import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/index.js';
import { useAuthStore } from '../store/authStore.js';
import socket from '../socket';
import toast from 'react-hot-toast';
import { FaTrash, FaLightbulb, FaWrench } from 'react-icons/fa';

const getCategoryIcon = (category) => {
    switch (category?.toLowerCase()) {
        case 'garbage': return <FaTrash className="text-xl" />;
        case 'streetlight': return <FaLightbulb className="text-xl" />;
        case 'pothole': return <FaWrench className="text-xl" />;
        default: return <FaWrench className="text-xl" />;
    }
};

const getPriorityBadge = (priority) => {
    const styles = {
        'Critical': 'bg-red-500 text-white',
        'High': 'bg-yellow-400 text-black',
        'Medium': 'bg-blue-500 text-white',
        'Low': 'bg-gray-400 text-white'
    };
    return (
        <span className={`px-3 py-1 text-xs font-bold rounded-full ${styles[priority]}`}>
            {priority === 'Critical' ? '🔥' : '⚠️'} {priority}
        </span>
    );
};

const WorkerDashboard = () => {
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('pending');
    const { user } = useAuthStore();

    const fetchTasks = useCallback(async () => {
        setLoading(true);
        try {
            const response = await api.get(`/reports/my-tasks?status=${filter}`);
            setTasks(response.data);
        } catch (error) {
            console.error("Failed to fetch tasks:", error);
        } finally {
            setLoading(false);
        }
    }, [filter]);

    useEffect(() => {
        fetchTasks();
    }, [fetchTasks]);

    // --- THIS IS THE FIX: Listen for the specific worker assignment event ---
    useEffect(() => {
        if (!user) return;

        const handleNewAssignment = (assignedReport) => {
            // Check if the report was assigned to the currently logged-in worker
            if (assignedReport.assignedWorker?._id === user.id) {
                toast.success(`You have a new task: ${assignedReport.category}`);
                // Re-fetch the task list to show the new task
                fetchTasks();
            }
        };

        socket.on('report:assignedToWorker', handleNewAssignment);

        return () => {
            socket.off('report:assignedToWorker', handleNewAssignment);
        };
    }, [user, fetchTasks]);

    return (
        <div className="max-w-4xl mx-auto">
            <div className="flex w-full mb-6">
                <button
                    onClick={() => setFilter('pending')}
                    className={`flex-1 py-3 text-lg font-bold rounded-l-lg transition-colors ${filter === 'pending' ? 'bg-indigo-600 text-white' : 'bg-white text-gray-700'}`}
                >
                    Pending
                </button>
                <button
                    onClick={() => setFilter('completed')}
                    className={`flex-1 py-3 text-lg font-bold rounded-r-lg transition-colors ${filter === 'completed' ? 'bg-indigo-600 text-white' : 'bg-white text-gray-700'}`}
                >
                    Completed
                </button>
            </div>

            <div>
                {loading && (
                    <div className="text-center p-6 text-gray-600">Loading tasks...</div>
                )}

                {!loading && tasks.length === 0 && (
                    <div className="text-center p-6 text-gray-600">
                        You have no {filter} tasks.
                    </div>
                )}

                {!loading && tasks.length > 0 && (
                    <div className="space-y-4">
                        {tasks.map(task => (
                            <Link to={`/worker/reports/${task._id}`} key={task._id} className="block bg-white p-4 rounded-lg shadow-md hover:shadow-lg transition-shadow">
                                <div className="flex justify-between items-start">
                                    {getPriorityBadge(task.priority)}
                                    {getCategoryIcon(task.category)}
                                </div>
                                <div className="mt-4">
                                    <p className="font-bold text-lg text-gray-800">{task.address?.street || 'Address not available'}</p>
                                    <div className="flex justify-between text-sm text-gray-500 mt-2">
                                        <span>#{task._id.slice(-6).toUpperCase()}</span>
                                        <span>Assigned: {new Date(task.createdAt).toLocaleDateString()}</span>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default WorkerDashboard;


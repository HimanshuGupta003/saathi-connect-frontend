import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { useAuthStore } from '../store/authStore';
import socket from '../socket';
import toast from 'react-hot-toast';

// --- Reusable Icon Components ---
const Icons = {
    Users: () => <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>,
    UserCheck: () => <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>,
};

// --- Stat Card Component (Styled to match the new design) ---
const StatCard = ({ title, value, change, icon, color }) => {
    const colorClasses = {
        green: { text: 'text-green-600' },
        blue: { text: 'text-blue-600' },
    };
    const classes = colorClasses[color] || colorClasses.blue;
    return (
        <div className="bg-white p-6 rounded-2xl border border-gray-200">
            <div className="p-3 rounded-lg inline-block bg-gray-100">{icon}</div>
            <p className="text-3xl font-bold text-gray-900 mt-4">{value}</p>
            <p className="text-sm font-medium text-gray-500">{title}</p>
            {change && <p className={`text-xs mt-1 ${classes.text}`}>{change}</p>}
        </div>
    );
};

// --- Reusable Worker Avatar ---
const WorkerAvatar = ({ worker }) => {
    if (worker.avatarUrl) {
        return <img src={worker.avatarUrl} alt="worker avatar" className="w-10 h-10 rounded-full"/>;
    }
    const initials = worker.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
    return (
        <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center">
            <span className="text-sm font-bold text-gray-700">{initials}</span>
        </div>
    );
};

const SubheadTeamPage = () => {
    const [team, setTeam] = useState([]);
    const [stats, setStats] = useState({ total: 0, available: 0 });
    const [loading, setLoading] = useState(true);
    const { user } = useAuthStore();
    const navigate = useNavigate();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newWorker, setNewWorker] = useState({ name: '', email: '', password: '' });

    const fetchTeamData = useCallback(async () => {
        if (!user?.department) {
            setLoading(false);
            return;
        }
        const deptId = user.department._id || user.department;
        try {
            const teamRes = await api.get(`/admin/staff?departmentId=${deptId}`);
            const workers = teamRes.data.filter(s => s.role === 'worker');
            setTeam(workers);
            setStats({
                total: workers.length,
                available: workers.filter(w => w.activeTasks === 0).length,
            });
        } catch (error) {
            console.error("Failed to fetch team data:", error);
            toast.error("Could not load team data.");
        } finally {
            setLoading(false);
        }
    }, [user]);

    useEffect(() => {
        fetchTeamData();
    }, [fetchTeamData]);

    useEffect(() => {
        const handleTeamChange = () => {
            toast.success("Team activity updated. Refreshing list...");
            fetchTeamData();
        };
        socket.on('report:assignedToWorker', handleTeamChange);
        return () => {
            socket.off('report:assignedToWorker', handleTeamChange);
        };
    }, [fetchTeamData]);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setNewWorker(prev => ({ ...prev, [name]: value }));
    };

    const handleCreateWorker = async (e) => {
        e.preventDefault();
        try {
            const deptId = user.department._id || user.department;
            await api.post('/admin/staff', { ...newWorker, role: 'worker', departmentId: deptId });
            toast.success('Worker created successfully!');
            setIsModalOpen(false);
            setNewWorker({ name: '', email: '', password: '' });
            fetchTeamData();
        } catch (error) {
            toast.error(`Failed to create worker: ${error.response?.data?.message || 'Server error'}`);
        }
    };
    
    return (
        <div className="space-y-6">
            <button onClick={() => navigate(-1)} className="inline-flex items-center gap-2 text-sm font-semibold text-gray-600 hover:text-gray-900">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
                Back
            </button>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard title="Total Workers" value={stats.total} icon={<Icons.Users />} color="green" change="+2.3% from last month" />
                <StatCard title="Available worker" value={stats.available} icon={<Icons.UserCheck />} color="blue" />
            </div>
            
            <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
                <div className="p-6 border-b flex items-center justify-between">
                    <h3 className="text-xl font-bold text-gray-900">Worker List</h3>
                    <button onClick={() => setIsModalOpen(true)} className="bg-red-600 text-white text-sm font-semibold px-5 py-2 rounded-lg hover:bg-red-700 transition">
                        + Create Team
                    </button>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-800 text-white">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium uppercase">Name</th>
                                <th className="px-6 py-3 text-left text-xs font-medium uppercase">Current Status</th>
                                <th className="px-6 py-3 text-left text-xs font-medium uppercase">Active Task</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {loading ? (
                                <tr><td colSpan="3" className="text-center py-8 text-gray-500">Loading team...</td></tr>
                            ) : team.map(worker => (
                                <tr key={worker._id}>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex items-center">
                                            <WorkerAvatar worker={worker} />
                                            <div className="ml-4">
                                                <div className="text-sm font-medium text-gray-900">{worker.name}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${worker.activeTasks > 0 ? 'bg-yellow-100 text-yellow-800' : 'bg-green-100 text-green-800'}`}>
                                            {worker.activeTasks > 0 ? 'On Task' : 'Available'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{worker.activeTasks}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {isModalOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white p-8 rounded-lg shadow-xl w-full max-w-md">
                        <h3 className="text-2xl font-bold mb-6">Create New Worker</h3>
                        <form onSubmit={handleCreateWorker} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Full Name</label>
                                <input type="text" name="name" value={newWorker.name} placeholder="Worker's full name" onChange={handleInputChange} required className="mt-1 w-full p-2 border rounded-md" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Email Address</label>
                                <input type="email" name="email" value={newWorker.email} placeholder="worker@email.com" onChange={handleInputChange} required className="mt-1 w-full p-2 border rounded-md" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Temporary Password</label>
                                <input type="password" name="password" value={newWorker.password} placeholder="Create a temporary password" onChange={handleInputChange} required className="mt-1 w-full p-2 border rounded-md" />
                            </div>
                            <div className="flex justify-end gap-4 pt-4">
                                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 bg-gray-200 rounded-md hover:bg-gray-300">Cancel</button>
                                <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700">Create</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default SubheadTeamPage;


import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api';
import { useAuthStore } from '../store/authStore';
import StatusTag from '../components/StatusTag';
import socket from '../socket';
import toast from 'react-hot-toast';

// --- Reusable Icon Components ---
const Icons = {
    Email: () => <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" /><path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" /></svg>,
    Location: () => <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 20l-4.95-5.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" /></svg>,
};

const UserAvatar = ({ user, className }) => {
    if (user.avatarUrl) {
        return <img src={user.avatarUrl} alt="avatar" className={className} />;
    }
    const initials = user.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
    return (
        <div className={`${className} bg-indigo-500 flex items-center justify-center`}>
            <span className="text-4xl font-bold text-white">{initials}</span>
        </div>
    );
};

const WorkerAvatar = ({ worker }) => {
    if (worker.avatarUrl) {
        return <img src={worker.avatarUrl} alt="worker avatar" className="w-10 h-10 rounded-full mr-3"/>;
    }
    const initials = worker.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
    return (
        <div className="w-10 h-10 rounded-full mr-3 bg-gray-300 flex items-center justify-center">
            <span className="text-sm font-bold text-gray-700">{initials}</span>
        </div>
    );
};

const SubheadAllReportsPage = () => {
    const [reports, setReports] = useState([]);
    const [team, setTeam] = useState([]);
    const [loading, setLoading] = useState(true);
    const { user } = useAuthStore();
    const navigate = useNavigate();
    const [filters, setFilters] = useState({
        status: '',
        priority: '',
        date: ''
    });

    const fetchReports = useCallback(async () => {
        if (!user?.department) {
            setLoading(false);
            return;
        }
        setLoading(true);
        try {
            const deptId = user.department._id || user.department;
            const params = new URLSearchParams({
                assignedDepartment: deptId,
            });
            Object.entries(filters).forEach(([key, value]) => {
                if (value) {
                    params.append(key, value);
                }
            });
            
            const [reportsRes, teamRes] = await Promise.all([
                api.get(`/reports/all?${params.toString()}`),
                api.get(`/admin/staff?departmentId=${deptId}`)
            ]);
            
            setReports(reportsRes.data);
            setTeam(teamRes.data.filter(s => s.role === 'worker'));
        } catch (error) {
            console.error("Failed to fetch reports:", error);
            toast.error("Could not load reports.");
        } finally {
            setLoading(false);
        }
    }, [user, filters]);

    useEffect(() => {
        fetchReports();
    }, [fetchReports]);

    // --- REAL-TIME UPDATE LISTENER ---
    useEffect(() => {
        const handleReportUpdate = () => {
            fetchReports(); // Re-fetch data on any relevant update
        };
        socket.on('report:created', handleReportUpdate);
        socket.on('report:assignedToWorker', handleReportUpdate);
        
        return () => {
            socket.off('report:created', handleReportUpdate);
            socket.off('report:assignedToWorker', handleReportUpdate);
        };
    }, [fetchReports]);

    const handleFilterChange = (e) => {
        const { name, value } = e.target;
        setFilters(prev => ({ ...prev, [name]: value }));
    };

    return (
        <div className="p-4">
            <div className="flex flex-col lg:flex-row lg:gap-6">
                <div className="flex-grow space-y-6">
                    <button onClick={() => navigate(-1)} className="inline-flex items-center gap-2 text-sm font-semibold text-gray-600 hover:text-gray-900">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
                        Back to Dashboard
                    </button>
                    <h2 className="text-3xl font-bold text-gray-800">All Reports for {user?.department?.name}</h2>
                    
                    {/* Filter Section */}
                    <div className="bg-white rounded-lg shadow-sm p-4">
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            <select name="status" value={filters.status} onChange={handleFilterChange} className="border border-gray-300 rounded-lg px-4 py-2 text-sm bg-white w-full">
                                <option value="">All Statuses</option>
                                <option value="Pending">Pending</option>
                                <option value="AssignedToDept">Assigned to Dept</option>
                                <option value="AssignedToWorker">Assigned to Worker</option>
                                <option value="Resolved">Resolved</option>
                                <option value="Rejected">Rejected</option>
                            </select>
                            <select name="priority" value={filters.priority} onChange={handleFilterChange} className="border border-gray-300 rounded-lg px-4 py-2 text-sm bg-white w-full">
                                <option value="">All Priorities</option>
                                <option value="Low">Low</option>
                                <option value="Medium">Medium</option>
                                <option value="High">High</option>
                                <option value="Critical">Critical</option>
                            </select>
                            <input type="date" name="date" value={filters.date} onChange={handleFilterChange} className="border border-gray-300 rounded-lg px-4 py-2 text-sm w-full"/>
                        </div>
                    </div>

                    {/* Table Section */}
                    <div className="bg-white rounded-lg shadow-sm overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-gray-800 text-white text-sm">
                                    <tr>
                                        <th className="py-3 px-4 text-left font-medium">Description</th>
                                        <th className="py-3 px-4 text-left font-medium">Category</th>
                                        <th className="py-3 px-4 text-left font-medium">Status</th>
                                        <th className="py-3 px-4 text-left font-medium">Priority</th>
                                        <th className="py-3 px-4 text-left font-medium">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {loading ? (
                                        <tr><td colSpan="5" className="text-center py-8 text-gray-500">Loading reports...</td></tr>
                                    ) : reports.length > 0 ? (
                                        reports.map(report => (
                                            <tr key={report._id} className="hover:bg-gray-50">
                                                <td className="py-3 px-4 text-sm">{report.description.substring(0, 50)}...</td>
                                                <td className="py-3 px-4 text-sm">{report.category}</td>
                                                <td className="py-3 px-4"><StatusTag text={report.status} /></td>
                                                <td className="py-3 px-4"><StatusTag text={report.priority} /></td>
                                                <td className="py-3 px-4">
                                                    <Link to={`/subhead/reports/${report._id}`} className="text-indigo-600 hover:text-indigo-800 text-sm font-semibold">
                                                        View Details
                                                    </Link>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="5" className="text-center py-12">
                                                <div className="flex flex-col items-center">
                                                    <svg className="w-16 h-16 text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
                                                    <p className="text-gray-500 text-lg">No reports found matching your criteria.</p>
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                {/* Right Sidebar */}
                <div className="lg:w-1/3 space-y-6 lg:sticky lg:top-6 h-fit">
                    <div className="bg-gray-800 p-6 rounded-2xl text-white text-center">
                        <UserAvatar user={user} className="w-24 h-24 rounded-full mx-auto border-4 border-gray-700" />
                        <h3 className="text-xl font-bold mt-4">{user.name}</h3>
                        <p className="text-sm text-gray-400">Subhead</p>
                         <div className="mt-6 text-left space-y-4 text-sm">
                            <div className="flex items-center text-gray-300">
                                <Icons.Email />
                                <span className="ml-3">{user.email}</span>
                            </div>
                            <div className="flex items-center text-gray-300">
                                <Icons.Location />
                                <span className="ml-3">{user.department?.name || 'Not specified'}</span>
                            </div>
                        </div>
                    </div>
                    <div className="bg-white p-6 rounded-2xl shadow-sm border">
                        <h3 className="font-bold text-gray-900 mb-4">My Team</h3>
                        <div className="space-y-4">
                            {team.map(worker => (
                                <div key={worker._id} className="flex items-center justify-between">
                                    <div className="flex items-center">
                                        <WorkerAvatar worker={worker} />
                                        <div>
                                            <p className="font-semibold text-sm text-gray-800">{worker.name}</p>
                                            <p className="text-xs text-gray-500">{worker.email}</p>
                                        </div>
                                    </div>
                                    <span className={`text-xs font-medium px-2 py-1 rounded-full ${worker.activeTasks > 0 ? 'bg-yellow-100 text-yellow-800' : 'bg-green-100 text-green-800'}`}>
                                        {worker.activeTasks > 0 ? 'On Task' : 'Available'}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SubheadAllReportsPage;


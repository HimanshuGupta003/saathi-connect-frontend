import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api';
import { useAuthStore } from '../store/authStore';
import socket from '../socket';
import toast from 'react-hot-toast';

// --- Reusable Icon Components for the UI ---
const Icons = {
    Clock: () => <svg className="w-6 h-6 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>,
    Users: () => <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>,
    Chart: () => <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>,
    Rupee: () => <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 8h6m-5 4h5m2 5H8M5 19V5a2 2 0 012-2h10a2 2 0 012 2v14a2 2 0 01-2 2H7a2 2 0 01-2-2z" /></svg>,
    Email: () => <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" /><path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" /></svg>,
    Location: () => <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 20l-4.95-5.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" /></svg>,
    TasksIcon: () => <svg className="w-6 h-6 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"/></svg>,
};

const StatCard = ({ title, value, icon, color, progress }) => {
    const colorClasses = {
        amber: { bg: 'bg-amber-50', border: 'border-amber-400', iconBg: 'bg-amber-100', progressBg: 'bg-amber-500' },
        blue: { bg: 'bg-blue-50', border: 'border-blue-400', iconBg: 'bg-blue-100', progressBg: 'bg-blue-500' },
        purple: { bg: 'bg-purple-50', border: 'border-purple-400', iconBg: 'bg-purple-100', progressBg: 'bg-purple-500' },
        red: { bg: 'bg-red-50', border: 'border-red-400', iconBg: 'bg-red-100', progressBg: 'bg-red-500' },
    };
    const classes = colorClasses[color] || colorClasses.blue;
    return (
        <div className={`p-5 rounded-2xl shadow-sm border ${classes.bg} ${classes.border}`}>
            <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-gray-600">{title}</p>
                <div className={`p-2 rounded-lg ${classes.iconBg}`}>{icon}</div>
            </div>
            <p className="text-3xl font-bold text-gray-900 mt-2">{value}</p>
            <div className="w-full bg-gray-200 rounded-full h-1.5 mt-3">
                <div className={`${classes.progressBg} h-1.5 rounded-full`} style={{ width: `${progress}%` }}></div>
            </div>
        </div>
    );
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

const PriorityPill = ({ priority }) => {
    const styles = {
        'Critical': 'bg-red-100 text-red-800',
        'High': 'bg-orange-100 text-orange-800',
        'Medium': 'bg-yellow-100 text-yellow-800',
        'Low': 'bg-blue-100 text-blue-800',
    };
    return <span className={`px-3 py-1 text-xs font-semibold rounded-full ${styles[priority] || 'bg-gray-100 text-gray-800'}`}>{priority}</span>;
};


const SubheadDashboard = () => {
    const [dashboardData, setDashboardData] = useState(null);
    const [team, setTeam] = useState([]);
    const [loading, setLoading] = useState(true);
    const { user } = useAuthStore();
    const navigate = useNavigate();

    const [priorityFilter, setPriorityFilter] = useState('All');
    const [sortFilter, setSortFilter] = useState('newest');

    const fetchDashboardData = useCallback(async () => {
        if (!user?.department) {
            setLoading(false);
            return;
        }
        const deptId = user.department._id || user.department;
        try {
            const [dashboardRes, teamRes] = await Promise.all([
                api.get('/subhead/dashboard'),
                // --- THIS IS THE FIX: Corrected the API endpoint ---
                api.get(`/admin/staff?departmentId=${deptId}`)
            ]);
            setDashboardData(dashboardRes.data);
            setTeam(teamRes.data.filter(s => s.role === 'worker'));
        } catch (error) {
            console.error("Failed to fetch dashboard data:", error);
            toast.error("Could not refresh dashboard data.");
        } finally {
            setLoading(false);
        }
    }, [user]);

    useEffect(() => {
        fetchDashboardData();
    }, [fetchDashboardData]);

    useEffect(() => {
        if (!user?.department) return;
        const handleNewReport = (newReport) => {
            const userDeptId = user.department._id || user.department;
            if (newReport.assignedDepartment?._id === userDeptId) {
                toast.success(`New report for your department! Refreshing...`);
                fetchDashboardData();
            }
        };
        socket.on('newReport', handleNewReport);
        return () => socket.off('newReport', handleNewReport);
    }, [user, fetchDashboardData]);

    const filteredAndSortedTasks = useMemo(() => {
        if (!dashboardData?.tasks) return [];

        return dashboardData.tasks
            .filter(task => {
                if (priorityFilter === 'All') return true;
                return task.priority === priorityFilter;
            })
            .sort((a, b) => {
                const dateA = new Date(a.createdAt);
                const dateB = new Date(b.createdAt);
                return sortFilter === 'newest' ? dateB - dateA : dateA - dateB;
            });
    }, [dashboardData, priorityFilter, sortFilter]);

    if (loading) return <div className="text-center p-8">Loading Dashboard...</div>;
    if (!user?.department || !dashboardData) return <div className="text-center p-8 text-red-500">Error: Could not load dashboard data. You may not be assigned to a department.</div>;

    const {
        pendingAssignment = 0,
        workersAvailable = 0,
        totalWorkers = 0,
        avgResolutionTimeDays = 0,
        remainingBudget = 0,
        performanceImprovement = 0,
    } = dashboardData;
    
    const budgetTotal = user.department?.budget?.total || 1;
    const budgetSpent = user.department?.budget?.spent || 0;
    const budgetUsedPercentage = (budgetSpent / budgetTotal) * 100;

    return (
        <div className="p-4">
            <div className="flex flex-col lg:flex-row lg:gap-6">
                <div className="flex-grow space-y-6">
                    <div>
                        <h1 className="text-4xl font-bold text-gray-900">Hello {user?.name}!</h1>
                        <p className="text-gray-600 mt-1">Municipal Corporation of {user?.zone?.name || 'your city'}</p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
                        <StatCard title="Pending Assignment" value={pendingAssignment} icon={<Icons.Clock />} color="amber" progress={(pendingAssignment / (pendingAssignment + 10)) * 100} />
                        <StatCard title="Workers Available" value={`${workersAvailable} of ${totalWorkers}`} icon={<Icons.Users />} color="blue" progress={totalWorkers > 0 ? (workersAvailable / totalWorkers) * 100 : 0} />
                        <StatCard title="Avg. Resolution Time" value={`${avgResolutionTimeDays} Days`} icon={<Icons.Chart />} color="purple" progress={100 - (avgResolutionTimeDays * 10)} />
                        <StatCard title="Remaining Budget" value={`₹${remainingBudget.toLocaleString('en-IN')}`} icon={<Icons.Rupee />} color="red" progress={100 - budgetUsedPercentage} />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="bg-white p-6 rounded-2xl shadow-sm border">
                            <p className="font-medium text-gray-600">Performance Analytics</p>
                            <p className={`text-3xl font-bold mt-2 ${performanceImprovement >= 0 ? 'text-green-600' : 'text-red-600'}`}>{performanceImprovement}% improvement</p>
                            <button onClick={() => navigate('/subhead/reports')} className="w-full mt-4 py-3 bg-gray-800 text-white font-semibold rounded-lg hover:bg-gray-900 transition">View All Reports</button>
                        </div>
                        <div className="bg-white p-6 rounded-2xl shadow-sm border">
                            <p className="font-medium text-gray-600">Performance Analytics</p>
                            <p className="text-3xl font-bold mt-2 text-gray-900">{totalWorkers} team</p>
                            <button onClick={() => navigate('/subhead/team')} className="w-full mt-4 py-3 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 transition">Manage team</button>
                        </div>
                    </div>

                    <div className="bg-white rounded-2xl shadow-sm border overflow-hidden">
                        <div className="p-6 border-b flex flex-wrap items-center justify-between gap-4">
                            <div className="flex items-center">
                                <Icons.TasksIcon />
                                <h3 className="text-xl font-bold">Prioritized Task</h3>
                            </div>
                            <div className="flex items-center gap-4">
                                <select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)} className="border border-gray-300 rounded-md px-3 py-1.5 text-sm bg-white">
                                    <option value="All">All Priorities</option>
                                    <option value="Critical">Critical</option>
                                    <option value="High">High</option>
                                    <option value="Medium">Medium</option>
                                    <option value="Low">Low</option>
                                </select>
                                <select value={sortFilter} onChange={(e) => setSortFilter(e.target.value)} className="border border-gray-300 rounded-md px-3 py-1.5 text-sm bg-white">
                                    <option value="newest">Newest First</option>
                                    <option value="oldest">Oldest First</option>
                                </select>
                            </div>
                        </div>
                        <div className="divide-y divide-gray-200">
                            {filteredAndSortedTasks.map(task => (
                                <div key={task._id} className="p-6 hover:bg-gray-50">
                                    <div className="grid grid-cols-12 gap-4">
                                        <div className="col-span-12 md:col-span-6">
                                            <p className="font-bold text-gray-900">{task.description}</p>
                                            <div className="flex items-center gap-6 mt-2 text-xs text-gray-500">
                                                <span><Icons.Location /> {task.address?.street || 'N/A'}</span>
                                                <span>{new Date(task.createdAt).toLocaleString()}</span>
                                            </div>
                                            <div className="mt-2">
                                                <span className="bg-gray-100 text-gray-700 text-xs font-semibold px-2 py-1 rounded-md">{task.upvotes} upvotes</span>
                                            </div>
                                        </div>
                                        <div className="col-span-6 md:col-span-3 flex items-center">
                                            <PriorityPill priority={task.priority} />
                                        </div>
                                        <div className="col-span-6 md:col-span-3 flex items-center justify-end">
                                            <Link to={`/subhead/reports/${task._id}`} className="bg-red-500 text-white text-sm font-semibold px-6 py-2 rounded-lg hover:bg-red-600 transition">
                                                View
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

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

export default SubheadDashboard;


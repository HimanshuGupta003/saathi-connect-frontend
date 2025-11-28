import React, { useState, useEffect } from 'react';
import { NavLink, Outlet, useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import socket from '../../socket';
import brandIcon from '../../assets/handshake.png';

// --- Reusable User Avatar Component ---
const UserAvatar = ({ user, className }) => {
    if (user.avatarUrl) {
        return <img src={user.avatarUrl} alt="avatar" className={className} />;
    }
    // Fallback to initials if no avatar URL
    const initials = user.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
    return (
        <div className={`${className} bg-indigo-500 flex items-center justify-center`}>
            <span className="text-sm font-bold text-white">{initials}</span>
        </div>
    );
};


const SubheadLayout = () => {
    const { user, logout } = useAuthStore();
    const navigate = useNavigate();

    // State for notifications and dropdowns
    const [notifications, setNotifications] = useState([]);
    const [isNotificationOpen, setIsNotificationOpen] = useState(false);
    const [isProfileOpen, setIsProfileOpen] = useState(false);

    // --- REAL-TIME SOCKET CONNECTION & EVENT HANDLING ---
    useEffect(() => {
        if (!user?.department) return;

        socket.connect();
        socket.on('connect', () => console.log('Subhead socket connected:', socket.id));

        // --- THIS IS THE FIX: Listen for the CORRECT event names ---
        const handleNewReport = (report) => {
            const userDeptId = user.department._id || user.department;
            // Check if the report belongs to this subhead's department
            if (report.assignedDepartment?._id === userDeptId) {
                const newNotification = {
                    id: report._id,
                    message: `New '${report.category}' report assigned to your department.`,
                    timestamp: new Date(),
                    read: false,
                };
                setNotifications(prev => [newNotification, ...prev]);
            }
        };

        const handleWorkerAssignment = (report) => {
            const userDeptId = user.department._id || user.department;
             // Also notify if a worker in my department was assigned
            if (report.assignedDepartment?._id === userDeptId) {
                const newNotification = {
                    id: report._id,
                    message: `Task '${report.category}' assigned to ${report.assignedWorker.name}.`,
                    timestamp: new Date(),
                    read: false,
                };
                setNotifications(prev => [newNotification, ...prev]);
            }
        }

        socket.on('report:created', handleNewReport);
        socket.on('report:assignedToWorker', handleWorkerAssignment);

        return () => {
            socket.off('report:created', handleNewReport);
            socket.off('report:assignedToWorker', handleWorkerAssignment);
            socket.disconnect();
        };
    }, [user]);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const handleBellClick = () => {
        setIsNotificationOpen(prev => !prev);
        setIsProfileOpen(false); // Close other dropdown
        if (!isNotificationOpen) {
            setNotifications(prev => prev.map(n => ({ ...n, read: true })));
        }
    };
    
    const handleAvatarClick = () => {
        setIsProfileOpen(prev => !prev);
        setIsNotificationOpen(false); // Close other dropdown
    };

    const unreadCount = notifications.filter(n => !n.read).length;

    const navLinkClass = ({ isActive }) =>
        `px-3 py-2 rounded-md text-sm font-medium transition-colors ${
      isActive 
        ? 'bg-gray-100 text-gray-900' 
        : 'text-gray-500 hover:bg-gray-100 hover:text-gray-900'
    }`;

    return (
        <div className="min-h-screen bg-gray-100 flex flex-col">
            <header className="bg-white text-gray-800 shadow-sm sticky top-0 z-40">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-16">
                        <div className="flex items-center">
                            <div className="flex-shrink-0 flex items-center gap-2">
                                <img src={brandIcon} alt="Saathi Connect" className="w-8 h-8 object-contain"/>
                                <span className="font-bold text-xl">
                                    <span className="text-red-500">Saathi</span>
                                    <span>Connect</span>
                                </span>
                            </div>
                            <div className="hidden md:block">
                                <div className="ml-10 flex items-baseline space-x-4">
                                    <NavLink to="/subhead/dashboard" className={navLinkClass}>Dashboard</NavLink>
                                    <NavLink to="/subhead/team" className={navLinkClass}>My Team</NavLink>
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center gap-4">
                            <div className="relative">
                                <button onClick={handleBellClick} className="p-1 rounded-full text-gray-500 hover:text-gray-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">
                                    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6 6 0 00-5-5.91V4a1 1 0 10-2 0v1.09A6 6 0 006 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
                                    {unreadCount > 0 && (
                                        <span className="absolute -top-1 -right-1 flex h-5 w-5"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span><span className="relative inline-flex rounded-full h-5 w-5 bg-red-500 text-xs items-center justify-center text-white">{unreadCount}</span></span>
                                    )}
                                </button>
                                {isNotificationOpen && (
                                    <div className="origin-top-right absolute right-0 mt-2 w-80 rounded-md shadow-lg py-1 bg-white ring-1 ring-black ring-opacity-5 z-50">
                                        <div className="px-4 py-2 font-semibold text-sm text-gray-800 border-b">Notifications</div>
                                        <div className="max-h-80 overflow-y-auto">
                                            {notifications.length > 0 ? (
                                                notifications.map(notif => (
                                                    <Link key={notif.id} to={`/subhead/reports/${notif.id}`} onClick={() => setIsNotificationOpen(false)} className="block px-4 py-3 text-sm text-gray-700 hover:bg-gray-100">
                                                        <p className="font-medium">{notif.message}</p>
                                                        <p className="text-xs text-gray-500 mt-1">{new Date(notif.timestamp).toLocaleString()}</p>
                                                    </Link>
                                                ))
                                            ) : (
                                                <p className="text-center text-sm text-gray-500 py-6">No new notifications.</p>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className="flex items-center gap-2">
                                <UserAvatar user={user} className="h-8 w-8 rounded-full" />
                                <span className="hidden sm:block text-sm font-medium text-gray-700">{user.name}</span>
                            </div>

                            <button onClick={handleLogout} title="Logout" className="p-2 rounded-full text-gray-500 hover:bg-gray-100 hover:text-red-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500">
                                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
                            </button>
                        </div>
                    </div>
                </div>
            </header>

            <main className="flex-1">
                <div className="h-full">
                    <Outlet />
                </div>
            </main>
        </div>
    );
};

export default SubheadLayout;


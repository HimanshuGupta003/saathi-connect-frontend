import React, { useState, useEffect } from 'react';
import { Outlet, useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import socket from '../../socket';

const WorkerLayout = () => {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const [notifications, setNotifications] = useState([]);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  useEffect(() => {
    if (!user) return;

    socket.connect();
    socket.on('connect', () => console.log('Worker socket connected:', socket.id));

    const handleNewReport = (newReport) => {
      // *** CRITICAL FILTER: Notify only if the report is assigned to ME ***
      if (newReport.assignedWorker?._id === user.id) {
        const newNotification = {
          id: newReport._id,
          message: `You have a new task: '${newReport.category}'.`,
          timestamp: new Date(),
          read: false,
        };
        setNotifications(prev => [newNotification, ...prev]);
      }
    };

    socket.on('newReport', handleNewReport);

    return () => {
      socket.off('newReport', handleNewReport);
      socket.disconnect();
    };
  }, [user]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleBellClick = () => {
    setIsDropdownOpen(prev => !prev);
    if (!isDropdownOpen) {
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    }
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="flex items-center justify-between px-6 bg-white shadow-md h-20">
        <h1 className="text-2xl font-bold text-gray-800">My Assigned Tasks</h1>
        <div className="flex items-center gap-4">
          
          {/* --- NOTIFICATION BELL --- */}
          <div className="relative">
            <button
              onClick={handleBellClick}
              className="w-10 h-10 flex items-center justify-center text-gray-600 hover:bg-gray-100 rounded-full transition"
              title="Notifications"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6 6 0 00-5-5.91V4a1 1 0 10-2 0v1.09A6 6 0 006 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
              {unreadCount > 0 && (
                <span className="absolute top-0 right-0 flex h-5 w-5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-5 w-5 bg-red-500 text-xs items-center justify-center text-white">{unreadCount}</span>
                </span>
              )}
            </button>
            {isDropdownOpen && (
              <div className="absolute top-14 right-0 w-80 bg-white rounded-lg shadow-2xl border z-50">
                <div className="p-3 border-b font-semibold text-sm text-gray-800">New Tasks</div>
                <div className="max-h-96 overflow-y-auto">
                  {notifications.length > 0 ? (
                    notifications.map((notif) => (
                      <Link to={`/worker/reports/${notif.id}`} key={notif.id} onClick={() => setIsDropdownOpen(false)} className="block px-4 py-3 hover:bg-gray-50">
                        <p className="font-semibold text-sm text-gray-900">{notif.message}</p>
                        <p className="text-xs text-gray-500 mt-1">{new Date(notif.timestamp).toLocaleString()}</p>
                      </Link>
                    ))
                  ) : (
                    <p className="text-center text-sm text-gray-500 py-6">No new tasks assigned.</p>
                  )}
                </div>
              </div>
            )}
          </div>

          <span className="font-medium">{user?.name || 'Worker'}</span>
          <button onClick={handleLogout} className="px-4 py-2 text-sm text-white bg-red-600 rounded-md hover:bg-red-700">
            Logout
          </button>
        </div>
      </header>
      <main className="p-4 md:p-6">
        <Outlet />
      </main>
    </div>
  );
};

export default WorkerLayout;

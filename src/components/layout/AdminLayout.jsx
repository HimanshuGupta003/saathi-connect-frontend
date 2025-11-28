import React, { useState, useEffect } from 'react';
import { NavLink, Outlet, useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import brandIcon from '../../assets/handshake.png';
import socket from '../../socket';

const AdminLayout = () => {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  // --- STATE MANAGEMENT FOR NOTIFICATIONS ---
  const [notifications, setNotifications] = useState([]);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  // --- REAL-TIME SOCKET CONNECTION & EVENT HANDLING ---
  useEffect(() => {
    socket.connect();

    socket.on('connect', () => {
      console.log('Socket connected for real-time notifications:', socket.id);
    });

    // Listen for the 'newReport' event from the server
    const handleNewReport = (newReport) => {
      console.log('New report notification received:', newReport);
      const notificationMessage = `New '${newReport.category}' report submitted.`;
      
      // Create a new notification object
      const newNotification = {
        id: newReport._id, // Use the report's ID for linking and key
        message: notificationMessage,
        timestamp: new Date(),
        read: false, // Start as unread
      };

      // Add the new notification to the top of the list
      setNotifications(prev => [newNotification, ...prev]);
    };

    socket.on('newReport', handleNewReport);

    // Cleanup on component unmount
    return () => {
      socket.off('newReport', handleNewReport);
      socket.disconnect();
    };
  }, []); // Empty dependency array ensures this runs only once

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleBellClick = () => {
    setIsDropdownOpen(prev => !prev);
    // When the user opens the dropdown, mark all notifications as read
    if (!isDropdownOpen) {
      setNotifications(prev => 
        prev.map(n => ({ ...n, read: true }))
      );
    }
  };

  // Calculate the number of unread notifications for the badge
  const unreadCount = notifications.filter(n => !n.read).length;

  const navLinkClass = ({ isActive }) =>
    [
      'group flex items-center gap-3 px-4 py-3 rounded-lg transition-colors',
      isActive
        ? 'bg-gray-100 text-gray-900 shadow-sm'
        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900',
    ].join(' ');

  // simple sidebar icons (no extra deps)
  const Icon = {
    dashboard: (
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
        <path d="M3 3h8v8H3V3zm10 0h8v5h-8V3zM3 13h5v8H3v-8zm7 0h11v8H10v-8z" />
      </svg>
    ),
    manage: (
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
        <path d="M10 4h4l1 3h4v5h-3l-2 3H8l-2-3H3V7h4l1-3zm0 10h4l2-3h3V9h-3l-1-3h-6l-1 3H5v2h3l2 3z" />
      </svg>
    ),
    reports: (
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
        <path d="M6 2h9l5 5v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zm8 1.5V8h4.5L14 3.5zM8 11h8v2H8v-2zm0 4h8v2H8v-2z" />
      </svg>
    ),
    action: (
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
        <path d="M1 21h22L12 2 1 21zm12-3h-2v2h2v-2zm0-6h-2v5h2v-5z" />
      </svg>
    ),
    logout: (
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
        <path d="M10 17l1.41-1.41L8.83 13H20v-2H8.83l2.58-2.59L10 7l-5 5 5 5zM4 3h8v2H6v14h6v2H4V3z" />
      </svg>
    ),
    bell: (
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 22a2 2 0 0 0 2-2H10a2 2 0 0 0 2 2zm6-6V11a6 6 0 0 0-5-5.91V4a1 1 0 0 0-2 0v1.09A6 6 0 0 0 6 11v5l-2 2v1h16v-1l-2-2z" />
      </svg>
    ),
    chat: (
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
        <path d="M4 4h16v12H5.17L4 17.17V4zm2 4h12v2H6V8zm0 4h9v2H6v-2z" />
      </svg>
    ),
  };

  return (
    <div className="h-screen w-screen overflow-hidden bg-gray-50 flex">
      {/* Sidebar */}
      <aside className="flex-none w-64 h-full bg-white border-r flex flex-col overflow-hidden">
        {/* Brand */}
        <div className="h-16 px-5 flex items-center gap-3">
          <img
            src={brandIcon}
            alt="Saathi Connect"
            className="w-8 h-8 object-contain"
          />
          <div className="leading-tight select-none">
            <div className="font-semibold">
              <span className="text-rose-600">Saathi</span>
              <span className="text-gray-900">Connect</span>
            </div>
          </div>
        </div>

        {/* Nav (no scroll) */}
        <nav className="px-3 py-2 space-y-1 overflow-hidden">
          <NavLink to="/admin/dashboard" className={navLinkClass}>
            <span className="text-gray-500 group-[.bg-gray-100]:text-gray-800">{Icon.dashboard}</span>
            <span className="text-sm">Dashboard</span>
          </NavLink>
          <NavLink to="/admin/management" className={navLinkClass}>
            <span className="text-gray-500 group-[.bg-gray-100]:text-gray-800">{Icon.manage}</span>
            <span className="text-sm">Managment</span>
          </NavLink>
          <NavLink to="/admin/reports" className={navLinkClass}>
            <span className="text-gray-500 group-[.bg-gray-100]:text-gray-800">{Icon.reports}</span>
            <span className="text-sm">All Report</span>
          </NavLink>
          <NavLink to="/admin/action-required" className={navLinkClass}>
            <span className="text-gray-500 group-[.bg-gray-100]:text-gray-800">{Icon.action}</span>
            <span className="text-sm">Action Required</span>
          </NavLink>
        </nav>

        {/* Sidebar footer (Logout) */}
        <div className="mt-auto p-3">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-gray-700 hover:bg-gray-100"
            title="Logout"
          >
            <span className="text-gray-500">{Icon.logout}</span>
            <span className="text-sm">Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Area */}
      <main className="flex-1 min-w-0 h-full flex flex-col">
        {/* Top header */}
        <header className="flex-none px-3 sm:px-5 pt-3">
          <div className="h-14 w-full bg-slate-800 text-white rounded-2xl shadow-md ring-1 ring-slate-700/60 flex items-center justify-between px-3 sm:px-5">
            <div className="text-sm text-white/0 select-none">&nbsp;</div>
            <div className="flex items-center gap-2 sm:gap-3">
              
              {/* --- FUNCTIONAL NOTIFICATION BELL --- */}
              <div className="relative">
                <button
                  onClick={handleBellClick}
                  className="w-9 h-9 inline-flex items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 transition"
                  title="Notifications"
                >
                  {Icon.bell}
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 flex h-5 w-5">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-5 w-5 bg-red-500 text-xs items-center justify-center">
                        {unreadCount}
                      </span>
                    </span>
                  )}
                </button>

                {/* --- NOTIFICATION DROPDOWN --- */}
                {isDropdownOpen && (
                  <div className="absolute top-12 right-0 w-80 bg-white rounded-lg shadow-2xl border border-gray-200 z-50 text-gray-800">
                    <div className="p-3 border-b font-semibold text-sm">
                      Notifications
                    </div>
                    <div className="max-h-96 overflow-y-auto">
                      {notifications.length > 0 ? (
                        notifications.map((notif) => (
                          <Link
                            to={`/admin/reports/${notif.id}`}
                            key={notif.id}
                            onClick={() => setIsDropdownOpen(false)}
                            className="block px-4 py-3 hover:bg-gray-50 transition-colors"
                          >
                            <p className="font-semibold text-sm">{notif.message}</p>
                            <p className="text-xs text-gray-500 mt-1">
                              {new Date(notif.timestamp).toLocaleString()}
                            </p>
                          </Link>
                        ))
                      ) : (
                        <p className="text-center text-sm text-gray-500 py-6">
                          No new notifications.
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </div>


              {/* Profile pill on the right */}
              <div className="flex items-center gap-3 pl-3 ml-1 bg-slate-900/40 rounded-full pr-3 ring-1 ring-white/10">
                <div className="w-9 h-9 rounded-full bg-gray-200 overflow-hidden flex items-center justify-center text-xs font-semibold text-gray-700 ring-1 ring-white/20">
                  {user?.name?.[0]?.toUpperCase() || 'A'}
                </div>
                <div className="leading-tight hidden sm:block">
                  <div className="text-sm font-medium text-white truncate max-w-[160px]">
                    {user?.name || 'Admin'}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Scrollable content area */}
        <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default AdminLayout;


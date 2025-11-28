import React from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';

const SuperAdminLayout = () => {
    const { user, logout } = useAuthStore();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const navLinkClass = ({ isActive }) =>
        `block px-4 py-2 mt-2 text-sm font-semibold rounded-lg ${
            isActive ? 'bg-gray-700 text-white' : 'text-gray-200 hover:bg-gray-700 hover:text-white'
        }`;

    return (
        <div className="flex h-screen bg-gray-100">
            {/* Sidebar */}
            <aside className="w-64 bg-gray-800 text-white flex flex-col">
                <div className="h-20 flex items-center justify-center border-b border-gray-700">
                    <h1 className="text-2xl font-bold">👑 Super Admin</h1>
                </div>
                <nav className="flex-1 px-4 py-4">
                    <NavLink to="/super-admin/dashboard" className={navLinkClass}>Dashboard</NavLink>
                    <NavLink to="/super-admin/zones" className={navLinkClass}>Manage Zones</NavLink>
                    <NavLink to="/super-admin/admins" className={navLinkClass}>Manage Zone Admins</NavLink>
                </nav>
                <div className="p-4 border-t border-gray-700">
                    <button onClick={handleLogout} className="w-full text-left px-4 py-2 text-sm font-semibold text-gray-200 rounded-lg hover:bg-red-600">
                        Logout
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 flex flex-col overflow-hidden">
                <header className="h-20 flex items-center justify-end px-6 bg-white border-b">
                    <span className="font-medium">Welcome, {user?.name || 'Super Admin'}</span>
                </header>
                <div className="flex-1 p-6 overflow-y-auto">
                    <Outlet /> {/* Child pages will be rendered here */}
                </div>
            </main>
        </div>
    );
};

export default SuperAdminLayout;
import React from 'react';

const SuperAdminDashboardPage = () => {
    return (
        <div>
            <h2 className="text-3xl font-bold mb-6 text-gray-800">Super Admin Dashboard</h2>
            <div className="bg-white p-6 rounded-lg shadow-md">
                <p className="text-gray-700">
                    Welcome to the Super Admin control panel. From here, you can manage the entire system.
                </p>
                <ul className="list-disc list-inside mt-4 space-y-2">
                    <li>Use <strong>Manage Zones</strong> to create new geographical areas like districts or cities.</li>
                    <li>Use <strong>Manage Zone Admins</strong> to create new administrator accounts and assign them to the zones you've created.</li>
                </ul>
            </div>
        </div>
    );
};

export default SuperAdminDashboardPage;
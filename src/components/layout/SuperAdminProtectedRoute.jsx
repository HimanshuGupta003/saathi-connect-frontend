import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';

const SuperAdminProtectedRoute = ({ children }) => {
    const { isAuthenticated, user } = useAuthStore();

    if (!isAuthenticated || user?.role !== 'super-admin') {
        // If not a logged-in super-admin, redirect to login
        return <Navigate to="/login" replace />;
    }

    return children;
};

export default SuperAdminProtectedRoute;
import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';

const ProtectedRoute = ({ children }) => {
    const { isAuthenticated, user } = useAuthStore();

    // Check 1: Is the user authenticated?
    // Check 2: Is the authenticated user an 'admin'?
    if (!isAuthenticated || user?.role !== 'admin') {
        // If not, redirect them to the login page.
        return <Navigate to="/login" replace />;
    }

    // If they are a logged-in admin, render the page they are trying to access.
    return children;
};

export default ProtectedRoute;
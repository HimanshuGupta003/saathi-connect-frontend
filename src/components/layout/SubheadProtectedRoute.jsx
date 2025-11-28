import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';

const SubheadProtectedRoute = ({ children }) => {
  const { isAuthenticated, user } = useAuthStore();

  // 1. Check if user is logged in
  // 2. Check if the user's role is specifically 'subhead'
  if (!isAuthenticated || user?.role !== 'subhead') {
    // If either check fails, redirect to the login page
    return <Navigate to="/login" replace />;
  }

  // If checks pass, show the requested page (the children)
  return children;
};

export default SubheadProtectedRoute;

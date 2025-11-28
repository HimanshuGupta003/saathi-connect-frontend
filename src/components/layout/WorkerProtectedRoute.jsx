import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';

const WorkerProtectedRoute = ({ children }) => {
  const { isAuthenticated, user } = useAuthStore();
  if (!isAuthenticated || user?.role !== 'worker') {
    return <Navigate to="/login" replace />;
  }
  return children;
};
export default WorkerProtectedRoute;
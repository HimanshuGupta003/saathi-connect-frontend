import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/authStore.js';
import { Toaster } from 'react-hot-toast'; // <-- 1. IMPORT TOASTER

// --- Page Imports ---
import LoginPage from './pages/LoginPage.jsx';

// --- Super Admin Imports ---
import SuperAdminProtectedRoute from './components/layout/SuperAdminProtectedRoute.jsx';
import SuperAdminLayout from './components/layout/SuperAdminLayout.jsx';
import SuperAdminDashboardPage from './pages/SuperAdminDashboardPage.jsx';
import ManageZonesPage from './pages/ManageZonesPage.jsx';
import ManageAdminsPage from './pages/ManageAdminsPage.jsx';

// --- Admin Imports ---
import ProtectedRoute from './components/layout/ProtectedRoute.jsx';
import AdminLayout from './components/layout/AdminLayout.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import AllReportsPage from './pages/AllReportsPage.jsx';
import ReportDetailPage from './pages/ReportDetailPage.jsx';
import ManagementPage from './pages/ManagementPage.jsx';
import ActionRequiredPage from './pages/ActionRequiredPage.jsx';
import DepartmentDetailPage from './pages/DepartmentDetailPage.jsx';
import StaffDetailPage from './pages/StaffDetailPage.jsx';

// --- Subhead Imports ---
import SubheadProtectedRoute from './components/layout/SubheadProtectedRoute.jsx';
import SubheadLayout from './components/layout/SubheadLayout.jsx';
import SubheadDashboard from './pages/SubheadDashboard.jsx';
import SubheadTeamPage from './pages/SubheadTeamPage.jsx';
import SubheadReportDetailPage from './pages/SubheadReportDetailPage.jsx';
import SubheadAllReportsPage from './pages/SubheadAllReportsPage.jsx'; // <-- IMPORT THE NEW PAGE


// --- Worker Imports ---
import WorkerProtectedRoute from './components/layout/WorkerProtectedRoute.jsx';
import WorkerLayout from './components/layout/WorkerLayout.jsx';
import WorkerDashboard from './pages/WorkerDashboard.jsx';
import WorkerReportDetailPage from './pages/WorkerReportDetailPage.jsx';


// A helper component to handle the initial redirect logic based on user role
const HomeRedirect = () => {
  const { isAuthenticated, user } = useAuthStore();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Redirect to the appropriate dashboard based on the user's role
  switch (user?.role) {
    case 'super-admin':
      return <Navigate to="/super-admin/dashboard" replace />;
    case 'admin':
      return <Navigate to="/admin/dashboard" replace />;
    case 'subhead':
      return <Navigate to="/subhead/dashboard" replace />;
    case 'worker':
      return <Navigate to="/worker/dashboard" replace />;
    default:
      // If role is unknown or citizen, redirect to login
      return <Navigate to="/login" replace />;
  }
};


function App() {
  return (
    <>

      <Toaster
        position="top-right"
        toastOptions={{
          success: {
            style: {
              background: '#22c55e', // Green
              color: 'white',
            },
            iconTheme: {
              primary: 'white',
              secondary: '#22c55e',
            },
          },
        }}
      />
      <Routes>
      <Route path="/login" element={<LoginPage />} />

      {/* --- ADD THIS: SUPER ADMIN ROUTES --- */}
      <Route
        path="/super-admin/*"
        element={
          <SuperAdminProtectedRoute>
            <SuperAdminLayout />
          </SuperAdminProtectedRoute>
        }
      >
        <Route path="dashboard" element={<SuperAdminDashboardPage />} />
        <Route path="zones" element={<ManageZonesPage />} />
        <Route path="admins" element={<ManageAdminsPage />} />
      </Route>

      {/* --- Your existing Admin routes --- */}
      <Route
        path="/admin/*"
        element={
          <ProtectedRoute>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="reports" element={<AllReportsPage />} />
        <Route path="reports/:reportId" element={<ReportDetailPage />} />
        <Route path="management" element={<ManagementPage />} />
        <Route path="staff/:staffId" element={<StaffDetailPage />} />
        <Route path="action-required" element={<ActionRequiredPage />} />
        <Route path="departments/:departmentId" element={<DepartmentDetailPage />} />
      </Route>

      {/* --- Your existing Subhead routes --- */}
      <Route
        path="/subhead/*"
        element={ <SubheadProtectedRoute><SubheadLayout /></SubheadProtectedRoute> }
      >
        <Route path="dashboard" element={<SubheadDashboard />} />
        <Route path="reports/:reportId" element={<SubheadReportDetailPage />} />
        <Route path="team" element={<SubheadTeamPage />} />
        <Route path="reports" element={<SubheadAllReportsPage />} />
      </Route>

      {/* --- Your existing Worker routes --- */}
      <Route
        path="/worker/*"
        element={ <WorkerProtectedRoute><WorkerLayout /></WorkerProtectedRoute> }
      >
        <Route path="dashboard" element={<WorkerDashboard />} />
        <Route path="reports/:reportId" element={<WorkerReportDetailPage />} />
      </Route>

      {/* --- UPDATE THIS: ROOT REDIRECT LOGIC --- */}
      <Route
        path="/"
        element={<HomeRedirect />}
      />
    </Routes>
    </>
    
  );
}

export default App;


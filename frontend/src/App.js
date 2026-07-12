import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Box, CircularProgress } from '@mui/material';
import { useAuth } from './context/AuthContext';

import DashboardLayout from './components/Layout/DashboardLayout';

import Login from './pages/Auth/Login';
import Register from './pages/Auth/Register';
import ForgotPassword from './pages/Auth/ForgotPassword';

import Dashboard from './pages/Dashboard/Dashboard';
import AssetRegistry from './pages/Products/AssetRegistry';
import AssetDetails from './pages/Products/AssetDetails';
import TransferHub from './pages/Operations/TransferHub';
import CreateTransfer from './pages/Operations/CreateTransfer';
import ServiceDesk from './pages/Operations/ServiceDesk';
import AuditCompliance from './pages/Operations/AuditCompliance';
import ResourceBooking from './pages/Operations/ResourceBooking';
import Reports from './pages/Reports/Reports';
import OrganizationSetup from './pages/Settings/OrganizationSetup';
import Settings from './pages/Settings/Settings';
import Profile from './pages/Profile/Profile';

const ProtectedRoute = ({ children, roles }) => {
  const { isAuthenticated, loading, user } = useAuth();

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="100vh">
        <CircularProgress />
      </Box>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (roles && user && !roles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
};

const PublicRoute = ({ children }) => {
  const { isAuthenticated } = useAuth();
  return !isAuthenticated ? children : <Navigate to="/" replace />;
};

function App() {
  return (
    <Routes>
      <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
      <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
      <Route path="/forgot-password" element={<PublicRoute><ForgotPassword /></PublicRoute>} />

      <Route path="/" element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
        <Route index element={<Dashboard />} />
        <Route path="assets" element={<ProtectedRoute roles={['asset_manager', 'department_head', 'employee']}><AssetRegistry /></ProtectedRoute>} />
        <Route path="assets/:id" element={<ProtectedRoute roles={['asset_manager', 'department_head', 'employee']}><AssetDetails /></ProtectedRoute>} />
        <Route path="transfers" element={<ProtectedRoute roles={['asset_manager', 'department_head', 'employee']}><TransferHub /></ProtectedRoute>} />
        <Route path="transfers/create" element={<ProtectedRoute roles={['asset_manager', 'department_head', 'employee']}><CreateTransfer /></ProtectedRoute>} />
        <Route path="maintenance" element={<ProtectedRoute roles={['asset_manager', 'department_head', 'employee']}><ServiceDesk /></ProtectedRoute>} />
        <Route path="audits" element={<ProtectedRoute roles={['admin', 'asset_manager']}><AuditCompliance /></ProtectedRoute>} />
        <Route path="bookings" element={<ProtectedRoute roles={['department_head', 'employee']}><ResourceBooking /></ProtectedRoute>} />
        <Route path="reports" element={<ProtectedRoute roles={['admin', 'asset_manager', 'department_head']}><Reports /></ProtectedRoute>} />
        <Route path="org-setup" element={<ProtectedRoute roles={['admin']}><OrganizationSetup /></ProtectedRoute>} />
        <Route path="settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
        <Route path="profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;

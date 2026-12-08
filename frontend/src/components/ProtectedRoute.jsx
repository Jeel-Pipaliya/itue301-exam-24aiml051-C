import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children, requiredRole }) => {
  const { token, role } = useAuth();

  if (!token) {
    return <Navigate to="/" replace />;
  }

  if (requiredRole && role !== requiredRole) {
    if (role === 'agent') return <Navigate to="/agent" replace />;
    if (role === 'admin') return <Navigate to="/admin" replace />;
    return <Navigate to="/my-parcels" replace />;
  }

  return children;
};

export default ProtectedRoute;

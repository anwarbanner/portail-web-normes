import React from 'react';
import { Navigate } from 'react-router';
import { isAdmin, isAuthenticated } from '../../app/auth';

export default function ProtectedRoute({ children }: { children: JSX.Element }) {
  if (!isAuthenticated()) return <Navigate to="/login" replace />;
  if (!isAdmin()) return <Navigate to="/compte" replace />;
  return children;
}

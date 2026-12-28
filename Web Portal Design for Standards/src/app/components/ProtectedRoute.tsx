import { Navigate } from 'react-router';
import { isAuthenticated, isAdmin, getSession } from '../auth';

export interface ProtectedRouteProps {
  children: React.ReactNode;
  requireAdmin?: boolean;
}

export default function ProtectedRoute({ children, requireAdmin = false }: ProtectedRouteProps) {
  if (!isAuthenticated()) {
    return <Navigate to="/login" replace />;
  }

  if (requireAdmin && !isAdmin()) {
    return <Navigate to="/compte" replace />;
  }

  return <>{children}</>;
}

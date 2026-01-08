import { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { LoadingSpinner } from '@/components/LoadingSpinner';

// Authentication bypass flag - MUST remain false in production
// Enable Lovable Cloud for proper backend authentication
const DEV_MODE_BYPASS = false;

interface ProtectedRouteProps {
  children: ReactNode;
  requireAuth?: boolean;
  redirectTo?: string;
}

/**
 * ProtectedRoute component that guards routes requiring authentication.
 * 
 * SECURITY NOTE: This provides client-side protection only.
 * For production apps, always implement server-side authentication
 * and authorization checks via API/database (e.g., Supabase RLS).
 */
export const ProtectedRoute = ({ 
  children, 
  requireAuth = true,
  redirectTo = '/login'
}: ProtectedRouteProps) => {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  // DEV MODE: Bypass auth check entirely
  if (DEV_MODE_BYPASS) {
    return <>{children}</>;
  }

  // Show loading state while checking auth
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  // Redirect to login if not authenticated
  if (requireAuth && !isAuthenticated) {
    return <Navigate to={redirectTo} state={{ from: location.pathname }} replace />;
  }

  return <>{children}</>;
};

import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { Spinner } from '@/components/ui/Spinner';
import { useAuth } from '@/hooks/useAuth';

export function ProtectedRoute() {
  const { user, loading, firebaseReady } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--color-background)] text-[var(--color-text-muted)] gap-2">
        <Spinner size="md" />
        <span className="text-[13px]">Checking session...</span>
      </div>
    );
  }

  if (!firebaseReady || !user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  return <Outlet />;
}

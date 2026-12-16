import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { PageLoader } from '../common/LoadingSkeleton';

export function AdminRoute({ children }: { children: ReactNode }) {
  const { user, adminProfile, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#35101D] pt-20">
        <PageLoader label="Verifying Administrator Session..." />
      </div>
    );
  }

  if (!user || !adminProfile) {
    return <Navigate to="/admin/login" replace />;
  }

  return <>{children}</>;
}

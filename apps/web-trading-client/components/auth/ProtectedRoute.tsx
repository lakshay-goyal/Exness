'use client';

import type { ProtectedRouteProps } from '@repo/shared-contracts/web-trading-client/components/auth/ProtectedRoute';
import { useRouter } from 'next/navigation';
import type React from 'react';
import { useEffect } from 'react';

import { DashboardSkeleton } from '@/components/dashboard/shared/LoadingSkeletons';
import { useAuth } from '@/context/AuthContext';

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  redirectTo = '/login',
}) => {
  const { isAuthenticated, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.push(redirectTo);
    }
  }, [isAuthenticated, loading, router, redirectTo]);

  if (loading || !isAuthenticated) {
    return <DashboardSkeleton />;
  }

  return <>{children}</>;
};

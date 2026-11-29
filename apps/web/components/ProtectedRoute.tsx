'use client';

import type { ProtectedRouteProps } from '@repo/types/web/components/ProtectedRoute';

import { DashboardSkeleton } from '@/components/dashboard/LoadingSkeletons';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import React, { useEffect } from 'react';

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

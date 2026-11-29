'use client';

import type { GuestRouteProps } from '@repo/types/web/components/GuestRoute';

import { LoginSkeleton } from '@/components/PageSkeletons';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import React, { useEffect } from 'react';

export const GuestRoute: React.FC<GuestRouteProps> = ({ children, redirectTo = '/dashboard' }) => {
  const { isAuthenticated, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && isAuthenticated) {
      router.push(redirectTo);
    }
  }, [isAuthenticated, loading, router, redirectTo]);

  if (loading || isAuthenticated) {
    return <LoginSkeleton />;
  }

  return <>{children}</>;
};

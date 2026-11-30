'use client';

import type { GuestRouteProps } from '@repo/shared-contracts/web-trading-client/components/GuestRoute';
import { useRouter } from 'next/navigation';
import type React from 'react';
import { useEffect } from 'react';

import { LoginSkeleton } from '@/components/shared/loading/PageSkeletons';
import { useAuth } from '@/context/AuthContext';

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

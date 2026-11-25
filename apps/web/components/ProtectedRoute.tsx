'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

interface ProtectedRouteProps {
  children: React.ReactNode;
  redirectTo?: string;
}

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

  if (loading) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="bg-background flex min-h-[100svh] items-center justify-center px-4"
      >
        <div className="flex flex-col items-center gap-5 text-center">
          <div className="relative flex size-16 items-center justify-center" aria-hidden="true">
            <svg
              viewBox="0 0 64 64"
              className="absolute inset-0 size-16 animate-spin"
              style={{ animationDuration: '1.1s' }}
            >
              <circle
                cx="32"
                cy="32"
                r="30"
                fill="none"
                stroke="rgb(255 255 255 / 0.06)"
                strokeWidth="1.5"
              />
              <circle
                cx="32"
                cy="32"
                r="30"
                fill="none"
                stroke="rgb(255 255 255 / 0.7)"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeDasharray="40 160"
              />
            </svg>
            <span className="neu-sm flex size-10 items-center justify-center rounded-xl text-white">
              <svg viewBox="0 0 24 24" className="size-4" fill="none">
                <path
                  d="M4 17 9.5 11l3.5 3.5L20 7"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="20" cy="7" r="1.6" fill="currentColor" />
              </svg>
            </span>
          </div>
          <p className="text-muted-foreground text-sm tracking-tight">Checking authentication…</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return <>{children}</>;
};

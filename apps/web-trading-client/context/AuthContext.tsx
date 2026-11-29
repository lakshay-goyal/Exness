'use client';

import type { AuthState } from '@repo/shared-contracts/web-trading-client/context/AuthContext';
import {
  selectIsAuthenticated,
  selectSessionPending,
  selectSessionToken,
  selectSessionUser,
} from '@repo/trading-client-state';
import { usePathname, useRouter } from 'next/navigation';
import { type ReactElement, type ReactNode, useCallback, useEffect, useRef } from 'react';

import { restoreSession, revalidateSession, signOut } from '@/lib/store/auth-session';
import { useAppDispatch, useAppSelector } from '@/lib/store/hooks';

const REVALIDATE_MS = 5 * 60 * 1000;

/**
 * Drives the session lifecycle (restore on load, periodic re-check, redirects).
 * The session itself lives in the Redux store (`@repo/trading-client-state` session slice);
 * this component holds no state of its own.
 */
export function AuthProvider({ children }: { children: ReactNode }): ReactElement {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const pathname = usePathname();
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  // Restore once per page load; later navigation must not re-run it.
  const restoreStarted = useRef(false);

  useEffect(() => {
    if (restoreStarted.current) return;
    restoreStarted.current = true;
    const url = new URL(window.location.href);
    const tokenFromUrl = url.searchParams.get('token');
    if (tokenFromUrl) {
      url.searchParams.delete('token');
      window.history.replaceState({}, '', url.toString());
    }
    void dispatch(restoreSession(tokenFromUrl))
      .unwrap()
      .then((signedIn) => {
        if (signedIn && (tokenFromUrl || pathname === '/login' || pathname === '/')) {
          router.push('/dashboard');
        }
      })
      .catch((error: unknown) => {
        console.error('Session restore failed:', error);
      });
  }, [dispatch, pathname, router]);

  useEffect(() => {
    if (!isAuthenticated) return undefined;
    const interval = setInterval(() => void dispatch(revalidateSession()), REVALIDATE_MS);
    return () => clearInterval(interval);
  }, [dispatch, isAuthenticated]);

  return <>{children}</>;
}

export function useAuth(): AuthState {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const loading = useAppSelector(selectSessionPending);
  const token = useAppSelector(selectSessionToken);
  const user = useAppSelector(selectSessionUser);
  const logout = useCallback(() => {
    void dispatch(signOut());
    router.push('/login');
  }, [dispatch, router]);
  return { isAuthenticated, loading, token, user, logout };
}

export type { AuthState } from '@repo/shared-contracts/web-trading-client/context/AuthContext';

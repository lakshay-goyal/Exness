import { createAsyncThunk } from '@reduxjs/toolkit';
import { sessionEnded, sessionStarted, type SessionUser, type ThunkExtra } from '@repo/state';
import { requestEnsureUser, requestVerifyUser, type VerifyResult } from './api';
import type { AppDispatch, RootState } from './index';

export const TOKEN_STORAGE_KEY = 'token';

/** Reads `{ userId | id, email }` from a JWT payload without verifying it (the backend does that). */
export const decodeTokenUser = (token: string): SessionUser | null => {
  const segment = token.split('.')[1];
  if (!segment) return null;
  try {
    const base64 = segment.replace(/-/g, '+').replace(/_/g, '/');
    const json = decodeURIComponent(
      Array.from(atob(base64), (c) => `%${c.charCodeAt(0).toString(16).padStart(2, '0')}`).join(''),
    );
    const payload = JSON.parse(json) as { userId?: unknown; id?: unknown; email?: unknown };
    const id = payload.userId ?? payload.id;
    return {
      id: typeof id === 'string' ? id : '',
      email: typeof payload.email === 'string' ? payload.email : '',
    };
  } catch {
    return null;
  }
};

export type SessionCheck = { status: 'valid'; user: SessionUser } | { status: 'invalid' | 'error' };

export interface VerifyDeps {
  verify?: (token: string) => Promise<VerifyResult>;
  ensureUser?: (token: string) => Promise<void>;
  wait?: (ms: number) => Promise<void>;
  maxAttempts?: number;
}

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/**
 * Confirms a token with the backend. A just-created user can 404 for a moment,
 * so `not-ready` is retried; 401/403 (and a user that never appears) are
 * `invalid`; network or server errors are `error` and must not sign the user out.
 */
export async function verifySession(token: string, deps: VerifyDeps = {}): Promise<SessionCheck> {
  const {
    verify = requestVerifyUser,
    ensureUser = requestEnsureUser,
    wait = sleep,
    maxAttempts = 5,
  } = deps;
  const user = decodeTokenUser(token);
  if (!user) return { status: 'invalid' };

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    const result = await verify(token);
    if (result.status === 'valid') {
      await ensureUser(token);
      return { status: 'valid', user: { ...user, id: result.userId ?? user.id } };
    }
    if (result.status === 'invalid' || result.status === 'error') return { status: result.status };
    if (attempt < maxAttempts) await wait(1000);
  }
  return { status: 'invalid' };
}

interface StorageLike {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
  removeItem: (key: string) => void;
}

type AuthThunkConfig = { state: RootState; dispatch: AppDispatch; extra: ThunkExtra };

const storage = (): StorageLike | null =>
  typeof window === 'undefined' ? null : window.localStorage;

/**
 * Session thunks bound to their verification dependencies; tests pass fakes,
 * the app uses the exports below (real backend calls).
 */
export const createSessionThunks = (deps: VerifyDeps = {}) => {
  /**
   * Restores the session from `?token=` (magic link) or localStorage. Resolves
   * to whether the user is signed in. Stored tokens survive a transient
   * verification error so a reload can retry.
   */
  const restoreSession = createAsyncThunk<boolean, string | null, AuthThunkConfig>(
    'session/restore',
    async (tokenFromUrl, { dispatch }) => {
      // Whatever fails, the session must leave `unknown`, or route guards spin forever.
      try {
        const store = storage();
        if (tokenFromUrl) store?.setItem(TOKEN_STORAGE_KEY, tokenFromUrl);
        const token = tokenFromUrl ?? store?.getItem(TOKEN_STORAGE_KEY) ?? null;
        if (!token) {
          dispatch(sessionEnded());
          return false;
        }

        const check = await verifySession(token, deps);
        if (check.status === 'valid') {
          dispatch(sessionStarted({ token, user: check.user }));
          return true;
        }
        if (check.status === 'invalid') store?.removeItem(TOKEN_STORAGE_KEY);
      } catch (error) {
        console.error('Error restoring session:', error);
      }
      dispatch(sessionEnded());
      return false;
    },
  );

  const signOut = createAsyncThunk<undefined, undefined, AuthThunkConfig>(
    'session/signOut',
    (_, { dispatch }) => {
      storage()?.removeItem(TOKEN_STORAGE_KEY);
      dispatch(sessionEnded());
      return undefined;
    },
  );

  /** Periodic re-check: only a definite rejection signs the user out, never a network blip. */
  const revalidateSession = createAsyncThunk<undefined, undefined, AuthThunkConfig>(
    'session/revalidate',
    async (_, { getState, dispatch }) => {
      const { token } = getState().session;
      if (!token) return undefined;
      const check = await verifySession(token, deps);
      // Only sign out the session that was checked, not one started meanwhile.
      if (check.status === 'invalid' && getState().session.token === token)
        await dispatch(signOut());
      return undefined;
    },
  );

  return { restoreSession, revalidateSession, signOut };
};

export const { restoreSession, revalidateSession, signOut } = createSessionThunks();

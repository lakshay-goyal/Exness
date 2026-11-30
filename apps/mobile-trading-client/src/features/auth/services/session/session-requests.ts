import type { MobileSessionResponse } from '@repo/shared-contracts';

import { authClient, BACKEND_URL } from '../auth-client';
import { logAuthEvent } from '../auth-logger';
import { deleteStoredAuthItem } from '../auth-storage';
import {
  ACCESS_TOKEN_EXPIRES_AT_KEY,
  ACCESS_TOKEN_KEY,
  AUTH_COOKIE_KEY,
  MOBILE_USER_KEY,
  REFRESH_TOKEN_KEY,
  storeMobileSession,
} from './session-storage';

export function getAuthCookie() {
  return authClient.getCookie();
}

export async function syncMobileSession() {
  const url = `${BACKEND_URL}/api/v1/auth/mobile/session-token`;
  const authCookie = getAuthCookie();

  logAuthEvent('session_sync_requested', {
    url,
    hasAuthCookie: Boolean(authCookie),
  });

  const response = await fetch(url, {
    credentials: 'omit',
    headers: {
      Cookie: authCookie,
    },
  });

  if (!response.ok) {
    logAuthEvent(
      'session_sync_failed',
      {
        status: response.status,
        statusText: response.statusText,
      },
      'error',
    );
    throw new Error('Unable to sync mobile session');
  }

  const data = (await response.json()) as MobileSessionResponse;
  await storeMobileSession(data);
  logAuthEvent('session_sync_succeeded', {
    userId: data.user.id,
    email: data.user.email,
    hasMobilePin: data.user.hasMobilePin,
  });
  return data;
}

export async function refreshMobileSession(refreshToken: string) {
  const url = `${BACKEND_URL}/api/v1/auth/mobile/refresh-token`;

  logAuthEvent('session_refresh_requested', {
    url,
    hasRefreshToken: Boolean(refreshToken),
  });

  const response = await fetch(url, {
    method: 'POST',
    credentials: 'omit',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ refreshToken }),
  });

  if (!response.ok) {
    logAuthEvent(
      'session_refresh_failed',
      {
        status: response.status,
        statusText: response.statusText,
      },
      'warn',
    );
    throw new Error('Unable to refresh mobile session');
  }

  const data = (await response.json()) as MobileSessionResponse;
  await storeMobileSession(data);
  logAuthEvent('session_refresh_succeeded', {
    userId: data.user.id,
    email: data.user.email,
    hasMobilePin: data.user.hasMobilePin,
  });

  return data;
}

export async function logoutMobileSession() {
  try {
    await authClient.signOut();
  } catch (error) {
    logAuthEvent(
      'session_logout_signout_failed',
      {
        error: error instanceof Error ? error.message : String(error),
      },
      'warn',
    );
  }

  await Promise.all([
    deleteStoredAuthItem('exness_legacy_token'),
    deleteStoredAuthItem(ACCESS_TOKEN_KEY),
    deleteStoredAuthItem(REFRESH_TOKEN_KEY),
    deleteStoredAuthItem(ACCESS_TOKEN_EXPIRES_AT_KEY),
    deleteStoredAuthItem(MOBILE_USER_KEY),
    deleteStoredAuthItem(AUTH_COOKIE_KEY),
  ]);

  logAuthEvent('session_logout_completed');
}

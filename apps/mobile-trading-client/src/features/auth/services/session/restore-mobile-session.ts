import type { MobileSessionResponse } from '@repo/shared-contracts';

import { logAuthEvent } from '../auth-logger';
import { getStoredAuthItem } from '../auth-storage';
import { decodeJwtPayload } from './decode-jwt-payload';
import { refreshMobileSession } from './session-requests';
import {
  ACCESS_TOKEN_EXPIRES_AT_KEY,
  ACCESS_TOKEN_KEY,
  ACCESS_TOKEN_REFRESH_WINDOW_MS,
  MOBILE_USER_KEY,
  REFRESH_TOKEN_KEY,
} from './session-storage';

export async function restoreMobileSession() {
  const [storedUser, accessToken, legacyToken, refreshToken, expiresAtValue] = await Promise.all([
    getStoredAuthItem(MOBILE_USER_KEY),
    getStoredAuthItem(ACCESS_TOKEN_KEY),
    getStoredAuthItem('exness_legacy_token'),
    getStoredAuthItem(REFRESH_TOKEN_KEY),
    getStoredAuthItem(ACCESS_TOKEN_EXPIRES_AT_KEY),
  ]);
  const storedAccessToken = accessToken || legacyToken;

  if (!storedAccessToken && !refreshToken) {
    logAuthEvent('session_restore_skipped', {
      hasStoredUser: Boolean(storedUser),
      hasAccessToken: Boolean(storedAccessToken),
      hasLegacyToken: Boolean(legacyToken),
      hasRefreshToken: Boolean(refreshToken),
    });
    return null;
  }

  const expiresAt = Number(expiresAtValue);
  const hasValidAccessToken =
    typeof storedAccessToken === 'string' &&
    ((Number.isFinite(expiresAt) && Date.now() + ACCESS_TOKEN_REFRESH_WINDOW_MS < expiresAt) ||
      (() => {
        const payload = decodeJwtPayload(storedAccessToken);
        return (
          payload?.type !== 'refresh' &&
          (typeof payload?.exp !== 'number' ||
            Date.now() + ACCESS_TOKEN_REFRESH_WINDOW_MS < payload.exp * 1000)
        );
      })());

  if (hasValidAccessToken) {
    try {
      const decodedPayload = decodeJwtPayload(storedAccessToken);
      const user = storedUser
        ? (JSON.parse(storedUser) as MobileSessionResponse['user'])
        : {
            id: decodedPayload?.userId || '',
            email: decodedPayload?.email || '',
            name: decodedPayload?.email || 'Authenticated user',
            image: null,
            hasMobilePin: false,
          };
      logAuthEvent('session_restore_succeeded', {
        userId: user.id,
        email: user.email,
        source: accessToken ? 'stored_access_token' : 'legacy_token',
      });
      return {
        token: storedAccessToken,
        accessToken: storedAccessToken,
        refreshToken: refreshToken || undefined,
        accessTokenExpiresIn: Number.isFinite(expiresAt)
          ? Math.floor((expiresAt - Date.now()) / 1000)
          : 0,
        refreshTokenExpiresIn: 0,
        user,
      } satisfies MobileSessionResponse;
    } catch {
      logAuthEvent('session_restore_user_parse_failed', undefined, 'warn');
    }
  }

  if (refreshToken) {
    return refreshMobileSession(refreshToken);
  }

  return null;
}

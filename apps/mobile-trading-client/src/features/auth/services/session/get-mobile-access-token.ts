import { getStoredAuthItem } from '../auth-storage';
import { decodeJwtPayload } from './decode-jwt-payload';
import { refreshMobileSession } from './session-requests';
import {
  ACCESS_TOKEN_EXPIRES_AT_KEY,
  ACCESS_TOKEN_KEY,
  ACCESS_TOKEN_REFRESH_WINDOW_MS,
  REFRESH_TOKEN_KEY,
} from './session-storage';

export async function getMobileAccessToken() {
  const [accessToken, legacyToken, refreshToken, expiresAtValue] = await Promise.all([
    getStoredAuthItem(ACCESS_TOKEN_KEY),
    getStoredAuthItem('exness_legacy_token'),
    getStoredAuthItem(REFRESH_TOKEN_KEY),
    getStoredAuthItem(ACCESS_TOKEN_EXPIRES_AT_KEY),
  ]);
  const storedAccessToken = accessToken || legacyToken;

  if (storedAccessToken) {
    const expiresAt = Number(expiresAtValue);
    const hasValidStoredToken =
      (Number.isFinite(expiresAt) && Date.now() + ACCESS_TOKEN_REFRESH_WINDOW_MS < expiresAt) ||
      (() => {
        const payload = decodeJwtPayload(storedAccessToken);
        return (
          payload?.type !== 'refresh' &&
          (typeof payload?.exp !== 'number' ||
            Date.now() + ACCESS_TOKEN_REFRESH_WINDOW_MS < payload.exp * 1000)
        );
      })();

    if (hasValidStoredToken) {
      return storedAccessToken;
    }
  }

  if (refreshToken) {
    const refreshedSession = await refreshMobileSession(refreshToken);
    return refreshedSession.accessToken || refreshedSession.token;
  }

  return storedAccessToken || null;
}

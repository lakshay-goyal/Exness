import type { MobileSessionResponse } from '@repo/shared-contracts';
import { AUTH_CONFIG, STORAGE_KEYS } from '@repo/utils/constants';

import { setStoredAuthItem } from '../auth-storage';
import { decodeJwtPayload } from './decode-jwt-payload';

export const ACCESS_TOKEN_KEY = STORAGE_KEYS.ACCESS_TOKEN;

export const REFRESH_TOKEN_KEY = STORAGE_KEYS.REFRESH_TOKEN;

export const ACCESS_TOKEN_EXPIRES_AT_KEY = STORAGE_KEYS.ACCESS_TOKEN_EXPIRES_AT;

export const MOBILE_USER_KEY = STORAGE_KEYS.MOBILE_USER;

export const AUTH_COOKIE_KEY = STORAGE_KEYS.AUTH_COOKIE;

export const ACCESS_TOKEN_REFRESH_WINDOW_MS = AUTH_CONFIG.ACCESS_TOKEN_REFRESH_WINDOW_MS;

function getAccessTokenExpiresAt(token: string, expiresIn?: number) {
  if (typeof expiresIn === 'number' && Number.isFinite(expiresIn)) {
    return Date.now() + expiresIn * 1000;
  }

  const payload = decodeJwtPayload(token);

  if (typeof payload?.exp === 'number') {
    return payload.exp * 1000;
  }

  return Date.now() + AUTH_CONFIG.ACCESS_TOKEN_FALLBACK_TTL_MS;
}

export async function storeMobileSession(data: MobileSessionResponse) {
  const accessToken = data.accessToken || data.token;
  const accessTokenExpiresAt = getAccessTokenExpiresAt(accessToken, data.accessTokenExpiresIn);
  const writes = [
    setStoredAuthItem('exness_legacy_token', accessToken),
    setStoredAuthItem(ACCESS_TOKEN_KEY, accessToken),
    setStoredAuthItem(ACCESS_TOKEN_EXPIRES_AT_KEY, String(accessTokenExpiresAt)),
    setStoredAuthItem(MOBILE_USER_KEY, JSON.stringify(data.user)),
  ];

  if (data.refreshToken) {
    writes.push(setStoredAuthItem(REFRESH_TOKEN_KEY, data.refreshToken));
  }

  await Promise.all(writes);
}

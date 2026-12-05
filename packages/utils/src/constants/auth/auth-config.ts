export const AUTH_CONFIG = {
  APP_NAME: 'Exness',
  /** Must equal `expo.scheme` in apps/mobile-trading-client/app.json (OAuth callbacks deep-link to it). */
  MOBILE_SCHEME: 'exness-mobile',
  STORAGE_PREFIX: 'exness',
  COOKIE_PREFIX: 'better-auth',
  MOBILE_ORIGINS: ['exness-mobile://', 'exness-mobile://*'],
  DEVELOPMENT_ORIGINS: ['exp://', 'exp://**', 'exp://192.168.*.*:*/**'],
  ACCESS_TOKEN_REFRESH_WINDOW_MS: 60_000,
  ACCESS_TOKEN_FALLBACK_TTL_MS: 7 * 24 * 60 * 60 * 1000,
} as const;

/** POST /auth/login sends an email, so it is limited per address and per client. */
export const LOGIN_RATE_LIMIT = {
  WINDOW_MS: 15 * 60 * 1000,
  MAX_PER_EMAIL: 5,
  MAX_PER_CLIENT: 20,
} as const;

export const STORAGE_KEYS = {
  WEB_TOKEN: 'token',
  ACCESS_TOKEN: 'exness_access_token',
  REFRESH_TOKEN: 'exness_refresh_token',
  ACCESS_TOKEN_EXPIRES_AT: 'exness_access_token_expires_at',
  MOBILE_USER: 'exness_mobile_user',
  AUTH_COOKIE: 'exness_cookie',
  BIOMETRIC_ENABLED: 'exness_biometric_enabled',
} as const;

export const AUTH_MODELS = ['authUser', 'authSession', 'authAccount', 'authVerification'] as const;

export const ACCESS_TOKEN_ERRORS = {
  wrong_type: 'Invalid token type.',
  bad_payload: 'Invalid token payload.',
  invalid: 'Invalid or expired token.',
} as const;

// ============================================
// Token Types
// ============================================
export const TOKEN_TYPES = {
  ACCESS: 'access',
  REFRESH: 'refresh',
  /** Single-purpose token inside the emailed login link; exchanged for an access token. */
  LOGIN_LINK: 'login_link',
} as const;

/** JWT lifetimes (jsonwebtoken `expiresIn` format). Every issued token expires. */
export const TOKEN_TTL = {
  ACCESS: '7d',
  REFRESH: '30d',
  LOGIN_LINK: '15m',
} as const;

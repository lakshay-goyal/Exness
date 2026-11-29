import { describe, expect, mock, test } from 'bun:test';
import jwt from 'jsonwebtoken';

// Isolate the token issuers from better-auth and Convex.
await mock.module(
  '../../../../../../../../apps/trading-api/src/features/auth/services/better-auth.js',
  () => ({ auth: {} }),
);
await mock.module(
  '../../../../../../../../apps/trading-api/src/features/auth/services/trading-user.js',
  () => ({ ensureTradingUser: () => Promise.resolve(null) }),
);

process.env.JWT_SECRET ??= 'test-secret';
const { createLegacyJwt, createLoginLinkToken, createMobileRefreshToken } =
  await import('../../../../../../../../apps/trading-api/src/features/auth/services/mobile-auth.js');
const { decodeAccessToken, verifyLoginLinkTokenPayload } =
  await import('../../../../../../../../apps/trading-api/src/features/auth/services/jwt-payload.js');

const user = { id: 'u1', email: 'a@b.co' };
const lifetimeSeconds = (token: string) => {
  const { exp, iat } = jwt.decode(token) as { exp: number; iat: number };
  return exp - iat;
};

describe('token issuers', () => {
  test('every issued token expires', () => {
    expect(lifetimeSeconds(createLoginLinkToken(user))).toBe(15 * 60);
    expect(lifetimeSeconds(createLegacyJwt(user))).toBe(7 * 24 * 60 * 60);
    expect(lifetimeSeconds(createMobileRefreshToken(user))).toBe(30 * 24 * 60 * 60);
  });

  test('a login-link token cannot be used as an access token', () => {
    const link = createLoginLinkToken(user);
    expect(verifyLoginLinkTokenPayload(link)).toMatchObject({ userId: 'u1', email: 'a@b.co' });
    expect(decodeAccessToken(link)).toEqual({ ok: false, reason: 'wrong_type' });
  });

  test('the access token issued at link exchange is accepted as an access token', () => {
    expect(decodeAccessToken(createLegacyJwt(user))).toMatchObject({ ok: true });
  });
});

import { beforeEach, describe, expect, mock, test } from 'bun:test';
import type { Request } from 'express';

// Isolate the service from better-auth, email and Convex.
await mock.module(
  '../../../../../../../../apps/trading-api/src/features/auth/services/better-auth.js',
  () => ({ auth: {} }),
);
await mock.module('@repo/email-notifications', () => ({
  sendEmailVerificationLink: () => Promise.resolve(),
}));
let tradingUser: { userID: string; email: string; balance: number } | null | Error = null;
await mock.module('@repo/trading-database', () => ({
  api: {
    users: { getByUserIdOrEmail: 'users:getByUserIdOrEmail', ensure: 'users:ensure' },
    authUsers: { getByEmail: 'authUsers:getByEmail' },
  },
  getTradingDatabase: () => ({
    query: () =>
      tradingUser instanceof Error ? Promise.reject(tradingUser) : Promise.resolve(tradingUser),
    mutation: () =>
      tradingUser instanceof Error ? Promise.reject(tradingUser) : Promise.resolve(tradingUser),
  }),
}));
// Bun shares module mocks across test files, and mobile-auth.test.ts stubs this module to
// return null. Mock it here too so these tests do not depend on file order.
await mock.module(
  '../../../../../../../../apps/trading-api/src/features/auth/services/trading-user.js',
  () => ({
    ensureTradingUser: () =>
      tradingUser instanceof Error ? Promise.reject(tradingUser) : Promise.resolve(tradingUser),
  }),
);

process.env.JWT_SECRET ??= 'test-secret';
const { createLoginLinkToken, createMobileRefreshToken } =
  await import('../../../../../../../../apps/trading-api/src/features/auth/services/mobile-auth.js');
const { TradingEngineRpcClient } =
  await import('../../../../../../../../apps/trading-api/src/infrastructure/engine/trading-engine-rpc-client.js');
const { authService } =
  await import('../../../../../../../../apps/trading-api/src/features/auth/services/auth.service.js');

const user = { id: 'u1', email: 'a@b.co' };
const requestWithEngine = (reply: () => Promise<Response>): Request =>
  ({ app: { locals: { engineClient: new TradingEngineRpcClient(reply) } } }) as unknown as Request;
const engineCreatesUser = requestWithEngine(() =>
  Promise.resolve(Response.json({ function: 'createUser', message: 'u1' })),
);
const engineDown = requestWithEngine(() => Promise.reject(new Error('connection refused')));

const rejectionOf = async (promise: Promise<unknown>): Promise<unknown> => {
  try {
    await promise;
  } catch (error) {
    return error;
  }
  return undefined;
};

beforeEach(() => {
  tradingUser = { userID: 'u1', email: 'a@b.co', balance: 0 };
});

describe('authService.refreshMobileToken', () => {
  test('rejects a refresh token that does not verify', async () => {
    expect(await authService.refreshMobileToken(engineCreatesUser, 'garbage')).toEqual({
      ok: false,
      error: 'Invalid refresh token',
    });
  });

  test('lets a database outage surface as an error instead of an invalid-token 401', async () => {
    tradingUser = new Error('Convex unreachable');
    const error = await rejectionOf(
      authService.refreshMobileToken(engineCreatesUser, createMobileRefreshToken(user)),
    );
    expect(String(error)).toContain('Convex unreachable');
  });
});

describe('authService.verifyEmailLink', () => {
  test('redirects with the access token in the URL fragment, not the query', async () => {
    const result = await authService.verifyEmailLink(engineCreatesUser, createLoginLinkToken(user));
    expect(result.ok).toBe(true);
    const redirect = result.ok && 'redirect' in result ? result.redirect : '';
    expect(redirect).toContain('/dashboard#token=');
    expect(redirect).not.toContain('?token=');
  });

  test('reports an unavailable engine as 503 with a sign-in message', async () => {
    const result = await authService.verifyEmailLink(engineDown, createLoginLinkToken(user));
    expect(result).toMatchObject({ ok: false, statusCode: 503 });
    expect(!result.ok && result.error).toContain('Sign-in is temporarily unavailable');
  });
});

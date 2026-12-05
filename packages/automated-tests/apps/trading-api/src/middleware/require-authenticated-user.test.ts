import { beforeEach, describe, expect, mock, test } from 'bun:test';
import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';

// Fake Convex user lookup: returns the scripted user, or throws the scripted error.
let lookup: { userID: string; email: string } | null | Error = null;
await mock.module('@repo/trading-database', () => ({
  api: { users: { getByUserIdOrEmail: 'users:getByUserIdOrEmail' } },
  getTradingDatabase: () => ({
    query: () => (lookup instanceof Error ? Promise.reject(lookup) : Promise.resolve(lookup)),
  }),
}));

process.env.JWT_SECRET ??= 'test-secret';
const { config } = await import('@repo/utils/env');
const { authMiddleware } =
  await import('../../../../../../apps/trading-api/src/middleware/require-authenticated-user.js');

const accessToken = jwt.sign({ userId: 'u1', email: 'a@b.co', type: 'access' }, config.JWT_SECRET, {
  expiresIn: '1h',
});

// Runs the middleware; reports the HTTP status it answered with, or what it
// passed to next() (undefined = continue, an Error = handed to the error handler).
const run = async (authorization?: string) => {
  let status: number | undefined;
  let nextArg: unknown = 'not called';
  const res = {
    status: (code: number) => {
      status = code;
      return res;
    },
    json: () => res,
  } as unknown as Response;
  const req = {
    header: (name: string) => (name === 'Authorization' ? authorization : undefined),
  } as unknown as Request;
  await new Promise<void>((resolve) => {
    const next: NextFunction = (arg?: unknown) => {
      nextArg = arg;
      resolve();
    };
    const originalStatus = res.status.bind(res);
    res.status = ((code: number) => {
      resolve();
      return originalStatus(code);
    }) as Response['status'];
    void authMiddleware(req, res, next);
  });
  return { status, nextArg, user: (req as Request & { user?: { id: string } }).user };
};

beforeEach(() => {
  lookup = null;
});

describe('authMiddleware', () => {
  test('attaches the trading user for a valid access token', async () => {
    lookup = { userID: 'u1', email: 'a@b.co' };
    const result = await run(`Bearer ${accessToken}`);
    expect(result.nextArg).toBeUndefined();
    expect(result.user?.id).toBe('u1');
  });

  test('answers 401 for a missing or invalid token and an unknown user', async () => {
    expect((await run()).status).toBe(401);
    expect((await run('Bearer not-a-jwt')).status).toBe(401);
    lookup = null;
    expect((await run(`Bearer ${accessToken}`)).status).toBe(401);
  });

  test('hands a database outage to the error handler instead of answering 401', async () => {
    lookup = new Error('Convex unreachable');
    const result = await run(`Bearer ${accessToken}`);
    expect(result.status).toBeUndefined();
    expect(result.nextArg).toBeInstanceOf(Error);
  });
});

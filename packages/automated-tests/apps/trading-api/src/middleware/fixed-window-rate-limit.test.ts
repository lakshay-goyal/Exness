import { describe, expect, test } from 'bun:test';
import type { Request, Response } from 'express';

import {
  bodyEmailOf,
  clientAddressOf,
  createFixedWindowRateLimiter,
} from '../../../../../../apps/trading-api/src/middleware/fixed-window-rate-limit.js';

const fakeRequest = ({
  email,
  ip = '10.0.0.1',
  cfIp,
}: { email?: string; ip?: string; cfIp?: string } = {}): Request =>
  ({
    body: email === undefined ? {} : { email },
    socket: { remoteAddress: ip },
    header: (name: string) => (name.toLowerCase() === 'cf-connecting-ip' ? cfIp : undefined),
  }) as unknown as Request;

// Runs the middleware and reports whether the request was let through or the
// HTTP status it was answered with.
const run = (limiter: ReturnType<typeof createFixedWindowRateLimiter>, req: Request) => {
  let status: number | undefined;
  const headers: Record<string, string> = {};
  const res = {
    setHeader: (name: string, value: string) => {
      headers[name] = value;
    },
    status: (code: number) => {
      status = code;
      return res;
    },
    json: () => res,
  } as unknown as Response;
  let passed = false;
  limiter(req, res, () => {
    passed = true;
  });
  return { passed, status, headers };
};

describe('createFixedWindowRateLimiter', () => {
  test('lets requests through up to the limit, then answers 429 with Retry-After', () => {
    let now = 0;
    const limiter = createFixedWindowRateLimiter({
      windowMs: 60_000,
      max: 2,
      keyOf: bodyEmailOf,
      now: () => now,
    });
    const req = fakeRequest({ email: 'a@b.co' });
    expect(run(limiter, req).passed).toBe(true);
    expect(run(limiter, req).passed).toBe(true);
    now = 15_000;
    const third = run(limiter, req);
    expect(third.passed).toBe(false);
    expect(third.status).toBe(429);
    expect(third.headers['Retry-After']).toBe('45');
  });

  test('counts the same address regardless of case and surrounding spaces', () => {
    const limiter = createFixedWindowRateLimiter({ windowMs: 60_000, max: 1, keyOf: bodyEmailOf });
    expect(run(limiter, fakeRequest({ email: 'Jane@Example.com' })).passed).toBe(true);
    expect(run(limiter, fakeRequest({ email: ' jane@example.com ' })).passed).toBe(false);
    expect(run(limiter, fakeRequest({ email: 'other@example.com' })).passed).toBe(true);
  });

  test('starts a new window once the old one has expired', () => {
    let now = 0;
    const limiter = createFixedWindowRateLimiter({
      windowMs: 1_000,
      max: 1,
      keyOf: bodyEmailOf,
      now: () => now,
    });
    const req = fakeRequest({ email: 'a@b.co' });
    expect(run(limiter, req).passed).toBe(true);
    expect(run(limiter, req).passed).toBe(false);
    now = 1_000;
    expect(run(limiter, req).passed).toBe(true);
  });

  test('stays within its key budget under a flood of distinct keys', () => {
    const limiter = createFixedWindowRateLimiter({
      windowMs: 60_000,
      max: 1,
      maxKeys: 3,
      keyOf: bodyEmailOf,
    });
    for (const email of ['1@x.co', '2@x.co', '3@x.co', '4@x.co']) {
      expect(run(limiter, fakeRequest({ email })).passed).toBe(true);
    }
    // The oldest window was dropped to make room, so it starts afresh.
    expect(run(limiter, fakeRequest({ email: '1@x.co' })).passed).toBe(true);
    expect(run(limiter, fakeRequest({ email: '4@x.co' })).passed).toBe(false);
  });

  test('does not limit a request without a key', () => {
    const limiter = createFixedWindowRateLimiter({ windowMs: 60_000, max: 0, keyOf: bodyEmailOf });
    expect(run(limiter, fakeRequest()).passed).toBe(true);
  });
});

describe('clientAddressOf', () => {
  test('prefers the address Cloudflare reports, else the socket address', () => {
    expect(clientAddressOf(fakeRequest({ cfIp: '203.0.113.9', ip: '172.18.0.5' }))).toBe(
      '203.0.113.9',
    );
    expect(clientAddressOf(fakeRequest({ ip: '172.18.0.5' }))).toBe('172.18.0.5');
  });
});

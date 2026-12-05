import { describe, expect, test } from 'bun:test';

import type { VerifyResult } from '../../../../../../apps/web-trading-client/lib/store/api';
import {
  decodeTokenUser,
  takeTokenFromUrl,
  verifySession,
} from '../../../../../../apps/web-trading-client/lib/store/auth-session';

const encode = (payload: Record<string, unknown>): string =>
  `h.${btoa(JSON.stringify(payload)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')}.s`;

const token = encode({ userId: 'u1', email: 'jane@example.com' });

const sequence = (...results: VerifyResult[]) => {
  const calls: string[] = [];
  return {
    calls,
    verify: (t: string): Promise<VerifyResult> => {
      calls.push(t);
      return Promise.resolve(
        results[Math.min(calls.length - 1, results.length - 1)] ?? { status: 'error' },
      );
    },
  };
};

const noWait = (): Promise<void> => Promise.resolve();

describe('decodeTokenUser', () => {
  test('reads id and email from the payload', () => {
    expect(decodeTokenUser(token)).toEqual({ id: 'u1', email: 'jane@example.com' });
    expect(decodeTokenUser(encode({ id: 'u2' }))).toEqual({ id: 'u2', email: '' });
  });

  test('returns null for malformed tokens', () => {
    expect(decodeTokenUser('not-a-jwt')).toBeNull();
    expect(decodeTokenUser('a.%%%.c')).toBeNull();
  });
});

describe('verifySession', () => {
  test('valid token yields the user and ensures the user row', async () => {
    const ensured: string[] = [];
    const { verify } = sequence({ status: 'valid', userId: 'server-id' });
    const result = await verifySession(token, {
      verify,
      ensureUser: (t) => {
        ensured.push(t);
        return Promise.resolve();
      },
      wait: noWait,
    });
    expect(result).toEqual({
      status: 'valid',
      user: { id: 'server-id', email: 'jane@example.com' },
    });
    expect(ensured).toEqual([token]);
  });

  test('retries while the user row is not ready, then succeeds', async () => {
    const { verify, calls } = sequence(
      { status: 'not-ready' },
      { status: 'not-ready' },
      { status: 'valid' },
    );
    const result = await verifySession(token, { verify, ensureUser: noWait, wait: noWait });
    expect(result.status).toBe('valid');
    expect(calls).toHaveLength(3);
  });

  test('a user that never appears is invalid after maxAttempts', async () => {
    const { verify, calls } = sequence({ status: 'not-ready' });
    const result = await verifySession(token, {
      verify,
      ensureUser: noWait,
      wait: noWait,
      maxAttempts: 3,
    });
    expect(result.status).toBe('invalid');
    expect(calls).toHaveLength(3);
  });

  test('401/403 is invalid; a network error is error (not a sign-out)', async () => {
    expect(
      (await verifySession(token, { ...sequence({ status: 'invalid' }), wait: noWait })).status,
    ).toBe('invalid');
    expect(
      (await verifySession(token, { ...sequence({ status: 'error' }), wait: noWait })).status,
    ).toBe('error');
  });

  test('an undecodable token is invalid without calling the backend', async () => {
    const { verify, calls } = sequence({ status: 'valid' });
    expect((await verifySession('garbage', { verify, wait: noWait })).status).toBe('invalid');
    expect(calls).toHaveLength(0);
  });
});

describe('takeTokenFromUrl', () => {
  test('reads the magic-link token from the fragment and strips it', () => {
    expect(takeTokenFromUrl('https://app.test/dashboard#token=abc.def')).toEqual({
      token: 'abc.def',
      cleanedUrl: 'https://app.test/dashboard',
    });
  });

  test('still accepts a legacy ?token= link and strips it', () => {
    expect(takeTokenFromUrl('https://app.test/dashboard?token=abc&tab=open')).toEqual({
      token: 'abc',
      cleanedUrl: 'https://app.test/dashboard?tab=open',
    });
  });

  test('keeps other fragment values and reports no token when absent', () => {
    expect(takeTokenFromUrl('https://app.test/dashboard#token=t&x=1').cleanedUrl).toBe(
      'https://app.test/dashboard#x=1',
    );
    expect(takeTokenFromUrl('https://app.test/dashboard#section')).toEqual({
      token: null,
      cleanedUrl: 'https://app.test/dashboard#section',
    });
  });
});

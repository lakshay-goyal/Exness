import { sessionStarted } from '@repo/trading-client-state';
import { afterEach, beforeEach, describe, expect, test } from 'bun:test';

import type { VerifyResult } from '../../../../../../apps/web-trading-client/lib/store/api';
import {
  createSessionThunks,
  TOKEN_STORAGE_KEY,
} from '../../../../../../apps/web-trading-client/lib/store/auth-session';
import { makeStore } from '../../../../../../apps/web-trading-client/lib/store/index';

let verifyResult: VerifyResult = { status: 'valid' };

const { restoreSession, revalidateSession } = createSessionThunks({
  verify: () => Promise.resolve(verifyResult),
  ensureUser: () => Promise.resolve(),
  wait: () => Promise.resolve(),
});

const token = `h.${btoa(JSON.stringify({ userId: 'u1', email: 'a@b.co' }))}.s`;
const otherToken = `h.${btoa(JSON.stringify({ userId: 'u2', email: 'c@d.co' }))}.s`;

class MemoryStorage {
  items = new Map<string, string>();
  getItem(key: string): string | null {
    return this.items.get(key) ?? null;
  }
  setItem(key: string, value: string): void {
    this.items.set(key, value);
  }
  removeItem(key: string): void {
    this.items.delete(key);
  }
}

let storage = new MemoryStorage();
const globals = globalThis as { window?: unknown };

beforeEach(() => {
  storage = new MemoryStorage();
  globals.window = { localStorage: storage };
  verifyResult = { status: 'valid' };
});
afterEach(() => {
  delete globals.window;
});

describe('restoreSession', () => {
  test('a magic-link token is stored and starts the session', async () => {
    const store = makeStore();
    expect(await store.dispatch(restoreSession(token)).unwrap()).toBe(true);
    expect(store.getState().session).toMatchObject({ status: 'authenticated', token });
    expect(storage.getItem(TOKEN_STORAGE_KEY)).toBe(token);
  });

  test('no stored token ends the session (route guards stop loading)', async () => {
    const store = makeStore();
    expect(await store.dispatch(restoreSession(null)).unwrap()).toBe(false);
    expect(store.getState().session.status).toBe('anonymous');
  });

  test('a rejected token is removed; a transient error keeps it for the next load', async () => {
    storage.setItem(TOKEN_STORAGE_KEY, token);
    verifyResult = { status: 'error' };
    const store = makeStore();
    await store.dispatch(restoreSession(null));
    expect(store.getState().session.status).toBe('anonymous');
    expect(storage.getItem(TOKEN_STORAGE_KEY)).toBe(token);

    verifyResult = { status: 'invalid' };
    await store.dispatch(restoreSession(null));
    expect(storage.getItem(TOKEN_STORAGE_KEY)).toBeNull();
  });

  test('blocked storage still leaves the unknown state', async () => {
    globals.window = {
      get localStorage(): never {
        throw new Error('SecurityError');
      },
    };
    const store = makeStore();
    const error = console.error;
    console.error = () => undefined;
    expect(await store.dispatch(restoreSession(null)).unwrap()).toBe(false);
    console.error = error;
    expect(store.getState().session.status).toBe('anonymous');
  });
});

describe('revalidateSession', () => {
  test('signs out only on a definite rejection of the current token', async () => {
    const store = makeStore();
    store.dispatch(sessionStarted({ token, user: { id: 'u1', email: 'a@b.co' } }));

    verifyResult = { status: 'error' };
    await store.dispatch(revalidateSession());
    expect(store.getState().session.status).toBe('authenticated');

    verifyResult = { status: 'invalid' };
    await store.dispatch(revalidateSession());
    expect(store.getState().session.status).toBe('anonymous');
  });

  test('does not sign out a session that started while the check was running', async () => {
    const store = makeStore();
    store.dispatch(sessionStarted({ token, user: { id: 'u1', email: 'a@b.co' } }));
    verifyResult = { status: 'invalid' };
    const check = store.dispatch(revalidateSession());
    store.dispatch(sessionStarted({ token: otherToken, user: { id: 'u2', email: 'c@d.co' } }));
    await check;
    expect(store.getState().session).toMatchObject({ status: 'authenticated', token: otherToken });
  });
});

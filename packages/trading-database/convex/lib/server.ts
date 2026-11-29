import { v } from 'convex/values';

// Every function in this deployment is public at the Convex HTTP API, so each
// one takes a shared `secret` argument that must match the deployment env var
// CONVEX_SERVER_SECRET (set with `npx convex env set CONVEX_SERVER_SECRET ...`).
// Only our own services (Worker backend, engine, dbstorage) know it. The
// `@repo/trading-database` client injects it automatically.

export const serverSecret = { secret: v.string() };

// Mirrors DEFAULTS.INITIAL_USER_BALANCE in @repo/platform-config. Duplicated because
// the Convex bundle must not import @repo/platform-config (it pulls in dotenv/redis).
export const INITIAL_USER_BALANCE = 500000;

const constantTimeEqual = (a: string, b: string): boolean => {
  if (a.length !== b.length) {
    return false;
  }
  let mismatch = 0;
  for (let index = 0; index < a.length; index++) {
    mismatch |= a.charCodeAt(index) ^ b.charCodeAt(index);
  }
  return mismatch === 0;
};

export const assertServerSecret = (secret: string): void => {
  const expected = process.env.CONVEX_SERVER_SECRET;
  if (expected === undefined || expected === '') {
    throw new Error('CONVEX_SERVER_SECRET is not set on this Convex deployment');
  }
  if (!constantTimeEqual(secret, expected)) {
    throw new Error('Unauthorized');
  }
};

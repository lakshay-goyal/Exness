import { applyPersistenceEvent, getDb, type PersistenceResult } from '@repo/db';
import type { DbStorageEvent } from '@repo/types';

const isDbStorageEvent = (data: unknown): data is DbStorageEvent => {
  if (typeof data !== 'object' || data === null) return false;
  const { function: fn, message } = data as { function?: unknown; message?: unknown };
  return (fn === 'createCloseOrder' || fn === 'createUser') && typeof message === 'object' && message !== null;
};

// Returns 'skipped' for malformed entries so the consumer acknowledges them
// instead of redelivering a poison message forever. Convex errors propagate
// (entry stays pending and is retried).
export const dbStorageFunction = async (data: unknown): Promise<PersistenceResult> => {
  if (!isDbStorageEvent(data)) {
    console.error('dbStorage: ignoring malformed stream entry', data);
    return 'skipped';
  }
  return applyPersistenceEvent(getDb(), data);
};

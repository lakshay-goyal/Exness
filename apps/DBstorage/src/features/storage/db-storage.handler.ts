import { applyPersistenceEvent, getDb, type PersistenceResult } from '@repo/db';
import { DbStorageEventSchema } from '@repo/validation/db-storage-event';

// Returns 'skipped' for malformed entries so the consumer acknowledges them
// instead of redelivering a poison message forever. Convex errors propagate
// (entry stays pending and is retried).
export const dbStorageFunction = async (data: unknown): Promise<PersistenceResult> => {
  const parsed = DbStorageEventSchema.safeParse(data);
  if (!parsed.success) {
    const [issue] = parsed.error.issues;
    console.error('dbStorage: ignoring malformed stream entry', {
      path: issue?.path.join('.'),
      message: issue?.message,
    });
    return 'skipped';
  }
  return applyPersistenceEvent(getDb(), parsed.data);
};

import { TradingPersistenceEventSchema } from '@repo/runtime-validation/trading-persistence-event.schemas';
import {
  applyPersistenceEvent,
  getTradingDatabase,
  type PersistenceResult,
} from '@repo/trading-database';

// Returns 'skipped' for malformed entries so the consumer acknowledges them
// instead of redelivering a poison message forever. Convex errors propagate
// (entry stays pending and is retried).
/** Validates one untrusted Redis payload and applies the corresponding idempotent Convex persistence operation. */
export const persistValidatedTradingEvent = async (data: unknown): Promise<PersistenceResult> => {
  const parsed = TradingPersistenceEventSchema.safeParse(data);
  if (!parsed.success) {
    const [issue] = parsed.error.issues;
    console.error('dbStorage: ignoring malformed stream entry', {
      path: issue?.path.join('.'),
      message: issue?.message,
    });
    return 'skipped';
  }
  return applyPersistenceEvent(getTradingDatabase(), parsed.data);
};

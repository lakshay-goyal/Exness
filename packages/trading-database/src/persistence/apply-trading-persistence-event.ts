import { supportedSymbols, type TradingPersistenceEvent } from '@repo/shared-contracts';
import type { PersistenceResult } from '@repo/shared-contracts/trading-database/persistence/apply-trading-persistence-event';
import { ORDER_SIDES } from '@repo/utils/constants';

import { api } from '../../convex/_generated/api';
import type { ConvexServerClient } from '../client/convex-server-client';

const SYMBOLS = supportedSymbols;
const SIDES = ORDER_SIDES;

const isSymbol = (value: string): value is (typeof SYMBOLS)[number] =>
  (SYMBOLS as readonly string[]).includes(value);
const isSide = (value: string): value is (typeof SIDES)[number] =>
  (SIDES as readonly string[]).includes(value);

// Writes one engine persistence event to Convex. Shared by the DBstorage
// stream consumer and by the engine's direct-write fallback (used when the
// Upstash stream is unreachable), so both paths persist identically. Every
// write is idempotent, which makes stream redelivery safe.
/** Applies a trading account or closed-order event to Convex, reporting applied, duplicate, or skipped outcomes. */
export const applyPersistenceEvent = async (
  db: ConvexServerClient,
  event: TradingPersistenceEvent,
): Promise<PersistenceResult> => {
  if (event.function === 'createUser') {
    const { userId, userEmail } = event.message;
    await db.mutation(api.users.upsertFromEngine, { userId, email: userEmail });
    return 'applied';
  }

  const order = event.message;
  const symbol = order.symbol.toLowerCase();
  const type = order.type.toLowerCase();
  if (!isSymbol(symbol) || !isSide(type)) {
    console.error('createCloseOrder: invalid symbol/type', order.orderId, order.symbol, order.type);
    return 'skipped';
  }

  const outcome = await db.mutation(api.orders.recordClosed, {
    order: { ...order, symbol, type },
  });
  if (outcome === 'user_not_found') {
    console.error('createCloseOrder: user not found', order.userId);
    return 'skipped';
  }
  return outcome === 'duplicate' ? 'duplicate' : 'applied';
};

export type { PersistenceResult } from '@repo/shared-contracts/trading-database/persistence/apply-trading-persistence-event';

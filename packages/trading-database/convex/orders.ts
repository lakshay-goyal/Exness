import type { ClosedOrderRecord } from '@repo/shared-contracts/trading-database/convex/orders';
import { v } from 'convex/values';

import { mutation, type MutationCtx, query } from './_generated/server';
import { findByUserId } from './lib/accounts';
import { assertServerSecret, serverSecret } from './lib/server';

const symbol = v.union(v.literal('btc'), v.literal('sol'), v.literal('eth'));
const side = v.union(v.literal('buy'), v.literal('sell'));

/** Upper bound on one history page; also the page size when the caller sends no limit. */
const MAX_CLOSED_ORDERS_PAGE = 1000;
/** Bounds offset + limit so one read stays well under Convex's per-function document limit. */
const MAX_CLOSED_ORDERS_OFFSET = 10_000;

const clamp = (value: number, min: number, max: number): number =>
  Math.min(Math.max(Math.trunc(value), min), max);

/** Closed-trade history row as written by the engine (closePosition) and DBstorage (recordClosed). */
export const closedOrder = v.object({
  orderId: v.string(),
  userId: v.string(),
  symbol,
  type: side,
  quantity: v.number(),
  leverage: v.number(),
  openPrice: v.number(),
  closePrice: v.number(),
  openTime: v.number(),
  closeTime: v.number(),
  profitLoss: v.number(),
  takeProfit: v.union(v.number(), v.null()),
  stopLoss: v.union(v.number(), v.null()),
  stippage: v.union(v.number(), v.null()),
  closeReason: v.string(),
});

/** Inserts a closed-trade history row unless one with the same orderId exists. Caller has checked the user. */
export const insertClosedOrderOnce = async (
  ctx: MutationCtx,
  order: ClosedOrderRecord,
): Promise<'inserted' | 'duplicate'> => {
  const existing = await ctx.db
    .query('orders')
    .withIndex('by_orderId', (q) => q.eq('orderId', order.orderId))
    .first();
  if (existing !== null) {
    return 'duplicate';
  }
  await ctx.db.insert('orders', order);
  return 'inserted';
};

// Newest first. Without a limit the newest MAX_CLOSED_ORDERS_PAGE rows are returned.
export const listClosedByUser = query({
  args: {
    ...serverSecret,
    userId: v.string(),
    limit: v.optional(v.number()),
    offset: v.optional(v.number()),
  },
  handler: async (ctx, { secret, userId, limit, offset }): Promise<ClosedOrderRecord[]> => {
    assertServerSecret(secret);
    const pageSize = clamp(limit ?? MAX_CLOSED_ORDERS_PAGE, 1, MAX_CLOSED_ORDERS_PAGE);
    const skip = clamp(offset ?? 0, 0, MAX_CLOSED_ORDERS_OFFSET);
    const rows = (
      await ctx.db
        .query('orders')
        .withIndex('by_userId_closeTime', (q) => q.eq('userId', userId))
        .order('desc')
        .take(skip + pageSize)
    ).slice(skip);

    return rows.map((row) => ({
      orderId: row.orderId,
      userId: row.userId,
      symbol: row.symbol,
      type: row.type,
      quantity: row.quantity,
      leverage: row.leverage,
      openPrice: row.openPrice,
      closePrice: row.closePrice,
      openTime: row.openTime,
      closeTime: row.closeTime,
      profitLoss: row.profitLoss,
      takeProfit: row.takeProfit ?? null,
      stopLoss: row.stopLoss ?? null,
      stippage: row.stippage ?? null,
      closeReason: row.closeReason ?? 'manual',
    }));
  },
});

// Idempotent on orderId: the DBstorage consumer may redeliver a stream entry
// after a crash (at-least-once), and closePosition already writes the same row
// in the settlement transaction, so a duplicate is acknowledged, not re-inserted.
export const recordClosed = mutation({
  args: {
    ...serverSecret,
    order: closedOrder,
  },
  handler: async (ctx, { secret, order }): Promise<'inserted' | 'duplicate' | 'user_not_found'> => {
    assertServerSecret(secret);

    const existing = await ctx.db
      .query('orders')
      .withIndex('by_orderId', (q) => q.eq('orderId', order.orderId))
      .first();
    if (existing !== null) {
      return 'duplicate';
    }

    if ((await findByUserId(ctx, order.userId)) === null) {
      return 'user_not_found';
    }

    return insertClosedOrderOnce(ctx, order);
  },
});

export type { ClosedOrderRecord } from '@repo/shared-contracts/trading-database/convex/orders';

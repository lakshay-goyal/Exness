import { v } from 'convex/values';
import { mutation, query } from './_generated/server';
import { findByUserId } from './lib/accounts';
import { assertServerSecret, serverSecret } from './lib/server';

const symbol = v.union(v.literal('btc'), v.literal('sol'), v.literal('eth'));
const side = v.union(v.literal('buy'), v.literal('sell'));

export interface ClosedOrderRecord {
  orderId: string;
  userId: string;
  symbol: 'btc' | 'sol' | 'eth';
  type: 'buy' | 'sell';
  quantity: number;
  leverage: number;
  openPrice: number;
  closePrice: number;
  openTime: number;
  closeTime: number;
  profitLoss: number;
  takeProfit: number | null;
  stopLoss: number | null;
  stippage: number | null;
  closeReason: string;
}

// Newest first, like Prisma's `orderBy: { closeTime: 'desc' }`.
export const listClosedByUser = query({
  args: { ...serverSecret, userId: v.string() },
  handler: async (ctx, { secret, userId }): Promise<ClosedOrderRecord[]> => {
    assertServerSecret(secret);
    const rows = await ctx.db
      .query('orders')
      .withIndex('by_userId_closeTime', (q) => q.eq('userId', userId))
      .order('desc')
      .collect();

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
// after a crash (at-least-once), so a duplicate is acknowledged, not re-inserted.
export const recordClosed = mutation({
  args: {
    ...serverSecret,
    order: v.object({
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
    }),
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

    await ctx.db.insert('orders', order);
    return 'inserted';
  },
});

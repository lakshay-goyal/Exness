import { v } from 'convex/values';
import { mutation, query } from './_generated/server';
import type { Doc } from './_generated/dataModel';
import { findByUserId } from './lib/accounts';
import { assertServerSecret, serverSecret } from './lib/server';

// Durable side of the in-memory matching engine. Every position change is a
// single serializable Convex transaction: margin moves and the open-position
// row change together, so an engine restart reloads exactly what was open.

const symbol = v.union(v.literal('btc'), v.literal('sol'), v.literal('eth'));
const side = v.union(v.literal('buy'), v.literal('sell'));

const position = v.object({
  orderId: v.string(),
  userId: v.string(),
  symbol,
  type: side,
  quantity: v.number(),
  leverage: v.number(),
  openPrice: v.number(),
  openTime: v.number(),
  takeProfit: v.optional(v.number()),
  stopLoss: v.optional(v.number()),
  stippage: v.optional(v.number()),
});

export interface EngineStateUser {
  userId: string;
  userEmail: string;
  balance: number;
}

export interface EngineStatePosition {
  orderId: string;
  userId: string;
  symbol: 'btc' | 'sol' | 'eth';
  type: 'buy' | 'sell';
  quantity: number;
  leverage: number;
  openPrice: number;
  openTime: number;
  takeProfit?: number;
  stopLoss?: number;
  stippage?: number;
}

const toPosition = (row: Doc<'openOrders'>): EngineStatePosition => ({
  orderId: row.orderId,
  userId: row.userId,
  symbol: row.symbol,
  type: row.type,
  quantity: row.quantity,
  leverage: row.leverage,
  openPrice: row.openPrice,
  openTime: row.openTime,
  takeProfit: row.takeProfit ?? undefined,
  stopLoss: row.stopLoss ?? undefined,
  stippage: row.stippage ?? undefined,
});

// Boot-time state restore for the engine container.
export const loadState = query({
  args: serverSecret,
  handler: async (ctx, { secret }) => {
    assertServerSecret(secret);
    const [users, openOrders] = await Promise.all([
      ctx.db.query('users').collect(),
      ctx.db.query('openOrders').collect(),
    ]);
    return {
      users: users.map(
        (user): EngineStateUser => ({ userId: user.userID, userEmail: user.email, balance: user.balance }),
      ),
      openOrders: openOrders.map(toPosition),
    };
  },
});

// Reserve margin and record the position atomically. Replaces the old
// findUnique → updateMany(balance gte) → findUnique sequence.
export const openPosition = mutation({
  args: { ...serverSecret, position, margin: v.number() },
  handler: async (
    ctx,
    { secret, position: next, margin },
  ): Promise<
    | { ok: true; balance: number }
    | { ok: false; reason: 'user_not_found' }
    | { ok: false; reason: 'insufficient_balance'; balance: number }
  > => {
    assertServerSecret(secret);

    const user = await findByUserId(ctx, next.userId);
    if (user === null) {
      return { ok: false, reason: 'user_not_found' };
    }
    if (user.balance < margin) {
      return { ok: false, reason: 'insufficient_balance', balance: user.balance };
    }

    const balance = user.balance - margin;
    await ctx.db.patch(user._id, { balance });
    await ctx.db.insert('openOrders', next);
    return { ok: true, balance };
  },
});

// Release margin ± P&L and drop the open position atomically. A second close
// of the same order (manual close racing a stop-loss) finds no row and is
// rejected, so the balance can never be credited twice.
export const closePosition = mutation({
  args: { ...serverSecret, orderId: v.string(), userId: v.string(), balanceAdjustment: v.number() },
  handler: async (
    ctx,
    { secret, orderId, userId, balanceAdjustment },
  ): Promise<
    { ok: true; balance: number } | { ok: false; reason: 'order_not_found' | 'user_not_found' }
  > => {
    assertServerSecret(secret);

    const row = await ctx.db
      .query('openOrders')
      .withIndex('by_orderId', (q) => q.eq('orderId', orderId))
      .first();
    if (row?.userId !== userId) {
      return { ok: false, reason: 'order_not_found' };
    }

    const user = await findByUserId(ctx, userId);
    if (user === null) {
      return { ok: false, reason: 'user_not_found' };
    }

    const balance = user.balance + balanceAdjustment;
    await ctx.db.patch(user._id, { balance });
    await ctx.db.delete(row._id);
    return { ok: true, balance };
  },
});

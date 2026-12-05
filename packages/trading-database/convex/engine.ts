import type {
  EngineStatePosition,
  EngineStateUser,
} from '@repo/shared-contracts/trading-database/convex/engine';
import { v } from 'convex/values';

import type { Doc } from './_generated/dataModel';
import { mutation, query } from './_generated/server';
import { findByUserId } from './lib/accounts';
import { assertServerSecret, serverSecret } from './lib/server';
import { closedOrder, insertClosedOrderOnce } from './orders';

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
        (user): EngineStateUser => ({
          userId: user.userID,
          userEmail: user.email,
          balance: user.balance,
        }),
      ),
      openOrders: openOrders.map(toPosition),
    };
  },
});

// Reserve margin and record the position atomically. Replaces the old
// findUnique → updateMany(balance gte) → findUnique sequence. Idempotent on
// orderId: the engine retries with the same orderId when a response is lost,
// and a retry of an already-committed reservation must not debit again.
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
    const existing = await ctx.db
      .query('openOrders')
      .withIndex('by_orderId', (q) => q.eq('orderId', next.orderId))
      .first();
    if (existing !== null && existing.userId === next.userId) {
      return { ok: true, balance: user.balance };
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

// Release margin ± P&L, drop the open position and (when the engine sends it)
// write the closed-trade history row atomically. A second close of the same
// order (manual close racing a stop-loss) finds no open row and is rejected, so
// the balance can never be credited twice. A retry of a close that already
// committed (lost response) finds this order's history row and is reported as
// `alreadyClosed` with the current balance instead of failing.
// `closedOrder` is optional so an engine built before it existed keeps working.
export const closePosition = mutation({
  args: {
    ...serverSecret,
    orderId: v.string(),
    userId: v.string(),
    balanceAdjustment: v.number(),
    closedOrder: v.optional(closedOrder),
  },
  handler: async (
    ctx,
    { secret, orderId, userId, balanceAdjustment, closedOrder: history },
  ): Promise<
    | { ok: true; balance: number; alreadyClosed?: true }
    | { ok: false; reason: 'order_not_found' | 'user_not_found' }
  > => {
    assertServerSecret(secret);

    const row = await ctx.db
      .query('openOrders')
      .withIndex('by_orderId', (q) => q.eq('orderId', orderId))
      .first();
    if (row?.userId !== userId) {
      if (history !== undefined) {
        const closed = await ctx.db
          .query('orders')
          .withIndex('by_orderId', (q) => q.eq('orderId', orderId))
          .first();
        const user = closed?.userId === userId ? await findByUserId(ctx, userId) : null;
        if (user !== null) {
          return { ok: true, balance: user.balance, alreadyClosed: true };
        }
      }
      return { ok: false, reason: 'order_not_found' };
    }

    const user = await findByUserId(ctx, userId);
    if (user === null) {
      return { ok: false, reason: 'user_not_found' };
    }

    const balance = user.balance + balanceAdjustment;
    await ctx.db.patch(user._id, { balance });
    await ctx.db.delete(row._id);
    if (history?.orderId === orderId && history.userId === userId) {
      await insertClosedOrderOnce(ctx, history);
    }
    return { ok: true, balance };
  },
});

export type {
  EngineStatePosition,
  EngineStateUser,
} from '@repo/shared-contracts/trading-database/convex/engine';

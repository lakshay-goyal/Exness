import { v } from 'convex/values';

import { mutation, query } from './_generated/server';
import { findByEmail, findByUserId, toAccount, type TradingAccount } from './lib/accounts';
import { assertServerSecret, INITIAL_USER_BALANCE, serverSecret } from './lib/server';

export const getByUserId = query({
  args: { ...serverSecret, userId: v.string() },
  handler: async (ctx, { secret, userId }): Promise<TradingAccount | null> => {
    assertServerSecret(secret);
    const user = await findByUserId(ctx, userId);
    return user === null ? null : toAccount(user);
  },
});

export const getByEmail = query({
  args: { ...serverSecret, email: v.string() },
  handler: async (ctx, { secret, email }): Promise<TradingAccount | null> => {
    assertServerSecret(secret);
    const user = await findByEmail(ctx, email);
    return user === null ? null : toAccount(user);
  },
});

// Prisma's `findFirst({ where: { OR: [{ userID }, { email }] } })`.
export const getByUserIdOrEmail = query({
  args: { ...serverSecret, userId: v.string(), email: v.string() },
  handler: async (ctx, { secret, userId, email }): Promise<TradingAccount | null> => {
    assertServerSecret(secret);
    const user = (await findByUserId(ctx, userId)) ?? (await findByEmail(ctx, email));
    return user === null ? null : toAccount(user);
  },
});

// Backend `ensureTradingUser`: the email owns the account; a known userID with
// a new email gets its email updated; otherwise a fresh account is created.
export const ensure = mutation({
  args: { ...serverSecret, userId: v.string(), email: v.string() },
  handler: async (ctx, { secret, userId, email }): Promise<TradingAccount> => {
    assertServerSecret(secret);

    const byEmail = await findByEmail(ctx, email);
    if (byEmail !== null) {
      return toAccount(byEmail);
    }

    const byUserId = await findByUserId(ctx, userId);
    if (byUserId !== null) {
      if (byUserId.email !== email) {
        await ctx.db.patch(byUserId._id, { email });
      }
      return { ...toAccount(byUserId), email };
    }

    const account = { userID: userId, email, balance: INITIAL_USER_BALANCE };
    await ctx.db.insert('users', account);
    return account;
  },
});

// DBstorage `createUser` event: the engine's userId wins for an existing email.
export const upsertFromEngine = mutation({
  args: { ...serverSecret, userId: v.string(), email: v.string() },
  handler: async (ctx, { secret, userId, email }): Promise<TradingAccount> => {
    assertServerSecret(secret);

    const byEmail = await findByEmail(ctx, email);
    if (byEmail !== null) {
      if (byEmail.userID !== userId) {
        const previousUserId = byEmail.userID;
        await ctx.db.patch(byEmail._id, { userID: userId });
        // Keep positions and history attached to the account, mirroring the
        // engine's in-memory re-keying in register-trading-user.handler.ts.
        const [positions, history] = await Promise.all([
          ctx.db
            .query('openOrders')
            .withIndex('by_userId', (q) => q.eq('userId', previousUserId))
            .collect(),
          ctx.db
            .query('orders')
            .withIndex('by_userId_closeTime', (q) => q.eq('userId', previousUserId))
            .collect(),
        ]);
        await Promise.all(
          [...positions, ...history].map(async (row) => {
            await ctx.db.patch(row._id, { userId });
          }),
        );
      }
      return { ...toAccount(byEmail), userID: userId };
    }

    const byUserId = await findByUserId(ctx, userId);
    if (byUserId !== null) {
      await ctx.db.patch(byUserId._id, { email });
      return { ...toAccount(byUserId), email };
    }

    const account = { userID: userId, email, balance: INITIAL_USER_BALANCE };
    await ctx.db.insert('users', account);
    return account;
  },
});

import type { QueryCtx } from '../_generated/server';
import type { Doc } from '../_generated/dataModel';

export interface TradingAccount {
  userID: string;
  email: string;
  balance: number;
}

export const toAccount = (user: Doc<'users'>): TradingAccount => ({
  userID: user.userID,
  email: user.email,
  balance: user.balance,
});

export const findByUserId = async (ctx: QueryCtx, userId: string): Promise<Doc<'users'> | null> =>
  ctx.db
    .query('users')
    .withIndex('by_userID', (q) => q.eq('userID', userId))
    .first();

export const findByEmail = async (ctx: QueryCtx, email: string): Promise<Doc<'users'> | null> =>
  ctx.db
    .query('users')
    .withIndex('by_email', (q) => q.eq('email', email))
    .first();

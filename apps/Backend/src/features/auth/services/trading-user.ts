import { api, getDb, type TradingAccount } from '@repo/db';

// Find-or-create the trading account for an auth identity (one Convex transaction).
export async function ensureTradingUser(userId: string, email: string): Promise<TradingAccount> {
  return getDb().mutation(api.users.ensure, { userId, email });
}

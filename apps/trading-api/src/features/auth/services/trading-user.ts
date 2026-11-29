import { api, getTradingDatabase, type TradingAccount } from '@repo/trading-database';

// Find-or-create the trading account for an auth identity (one Convex transaction).
export async function ensureTradingUser(userId: string, email: string): Promise<TradingAccount> {
  return getTradingDatabase().mutation(api.users.ensure, { userId, email });
}

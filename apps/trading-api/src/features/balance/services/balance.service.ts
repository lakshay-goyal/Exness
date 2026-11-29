import { api, getTradingDatabase } from '@repo/trading-database';

class BalanceService {
  async getBalance(userId: string) {
    const user = await getTradingDatabase().query(api.users.getByUserId, { userId });

    if (!user) {
      return { ok: false as const, error: 'User not found' };
    }

    return {
      ok: true as const,
      data: {
        status: 'success',
        message: user.balance,
      },
    };
  }
}

export const balanceService = new BalanceService();

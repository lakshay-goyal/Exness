import { api, getDb } from '@repo/db';

class BalanceService {
  async getBalance(userId: string) {
    const user = await getDb().query(api.users.getByUserId, { userId });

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

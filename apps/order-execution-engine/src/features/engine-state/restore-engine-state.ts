import { api, getTradingDatabase } from '@repo/trading-database';
import { ENGINE_RESTORE_CONFIG } from '@repo/utils/constants';

import { openOrders } from './open-and-closed-orders.js';
import { users } from './trading-users.js';

const { MAX_ATTEMPTS, RETRY_DELAY_MS } = ENGINE_RESTORE_CONFIG;

// Hydrates in-memory engine state from Convex. Open positions are written in
// the same transaction as their margin (convex/engine.ts), so this restores
// exactly what was open when the previous container instance stopped.
/** Restores trading users and open positions from Convex before RPC serving starts; retries transient startup failures. */
export const restoreEngineStateFromDatabase = async (): Promise<void> => {
  for (let attempt = 1; ; attempt++) {
    try {
      const state = await getTradingDatabase().query(api.engine.loadState, {});

      users.splice(0, users.length, ...state.users);
      openOrders.splice(
        0,
        openOrders.length,
        ...state.openOrders.map((position) => ({
          ...position,
          openTime: new Date(position.openTime),
        })),
      );

      console.info(
        `Engine state restored: ${users.length} users, ${openOrders.length} open orders`,
      );
      return;
    } catch (error) {
      if (attempt >= MAX_ATTEMPTS) {
        throw error;
      }
      console.error(`Engine state restore failed (attempt ${attempt}/${MAX_ATTEMPTS}):`, error);
      await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
    }
  }
};

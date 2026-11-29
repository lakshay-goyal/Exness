import type { ClosedOrder, OpenOrder, PriceUpdate, TradingUser } from '@repo/shared-contracts';

// The engine starts empty and is hydrated from Convex at boot
// (apps/order-execution-engine/src/features/engine-state/restore-engine-state.ts).

/** Mutable engine collections for users, open/closed orders, and execution quotes. Startup restoration repopulates users and open positions. */
export class InMemoryTradingState {
  readonly users: TradingUser[];
  readonly openOrders: OpenOrder[];
  readonly closeOrders: ClosedOrder[];
  readonly prices: PriceUpdate[];

  constructor(state?: {
    users?: TradingUser[];
    openOrders?: OpenOrder[];
    closeOrders?: ClosedOrder[];
    prices?: PriceUpdate[];
  }) {
    const {
      users: usersParam,
      openOrders: openOrdersParam,
      closeOrders: closeOrdersParam,
      prices: pricesParam,
    } = state ?? {};
    this.users = usersParam ?? [];
    this.openOrders = openOrdersParam ?? [];
    this.closeOrders = closeOrdersParam ?? [];
    this.prices = pricesParam ?? [];
  }

  findUser(userId: string): TradingUser | undefined {
    return this.users.find((user) => user.userId === userId);
  }

  hasUser(userId: string): boolean {
    return this.users.some((user) => user.userId === userId);
  }
}

const tradingState = new InMemoryTradingState();

export const { users } = tradingState;
export const { openOrders } = tradingState;
export const { closeOrders } = tradingState;
export const { prices } = tradingState;

import type { BackendClosedTrade, BackendOpenTrade } from '@repo/shared-contracts';
import type {
  FakeGateway,
  TestStore,
} from '@repo/shared-contracts/automated-tests/packages/trading-client-state/test-helpers';

import { sessionStarted } from '../../../../trading-client-state/src/features/session/authenticated-session-slice';
import type { TradingApiGateway } from '../../../../trading-client-state/src/shared/api/trading-api-gateway';
import {
  createTradingStore,
  tradingRootReducer,
} from '../../../../trading-client-state/src/store/create-trading-store';

export const makeFakeGateway = (): FakeGateway => {
  const gateway: FakeGateway = {
    balance: 1000,
    open: [],
    closed: [],
    created: [],
    closedIds: [],
    contexts: [],
    fail: {},
    fetchBalance: async (ctx) => {
      await Promise.resolve();
      gateway.contexts.push(ctx);
      if (gateway.fail.fetchBalance !== undefined) throw gateway.fail.fetchBalance;
      return gateway.balance;
    },
    fetchOpenTrades: async (ctx) => {
      await Promise.resolve();
      gateway.contexts.push(ctx);
      if (gateway.fail.fetchOpenTrades !== undefined) throw gateway.fail.fetchOpenTrades;
      return gateway.open;
    },
    fetchClosedTrades: async (ctx) => {
      await Promise.resolve();
      gateway.contexts.push(ctx);
      if (gateway.fail.fetchClosedTrades !== undefined) throw gateway.fail.fetchClosedTrades;
      return gateway.closed;
    },
    createTrade: async (payload, ctx) => {
      await Promise.resolve();
      gateway.contexts.push(ctx);
      if (gateway.fail.createTrade !== undefined) throw gateway.fail.createTrade;
      gateway.created.push(payload);
      return { orderId: `order-${gateway.created.length}` };
    },
    closeTrade: async (orderId, ctx) => {
      await Promise.resolve();
      gateway.contexts.push(ctx);
      if (gateway.fail.closeTrade !== undefined) throw gateway.fail.closeTrade;
      gateway.closedIds.push(orderId);
    },
  };
  return gateway;
};

export const makeStore = (gateway: TradingApiGateway = makeFakeGateway()): TestStore =>
  createTradingStore(gateway, tradingRootReducer);

export const signIn = (store: TestStore, token = 'token-1', id = 'user-1'): void => {
  store.dispatch(sessionStarted({ token, user: { id, email: `${id}@example.com` } }));
};

export const openTrade = (overrides: Partial<BackendOpenTrade> = {}): BackendOpenTrade => ({
  orderId: 'o1',
  symbol: 'BTC',
  type: 'buy',
  quantity: 2,
  leverage: 10,
  openPrice: 100,
  currentPrice: 110,
  openTime: '2026-01-01T00:00:00Z',
  ...overrides,
});

export const closedTrade = (overrides: Partial<BackendClosedTrade> = {}): BackendClosedTrade => ({
  orderId: 'c1',
  symbol: 'ETH',
  type: 'sell',
  quantity: 1,
  leverage: 5,
  openPrice: 50,
  closePrice: 40,
  profitLoss: 10,
  closeReason: 'take_profit',
  ...overrides,
});

export type { FakeGateway } from '@repo/shared-contracts/automated-tests/packages/trading-client-state/test-helpers';

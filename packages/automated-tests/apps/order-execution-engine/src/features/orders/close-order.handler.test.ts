import type { ClosedOrder, TradingPersistenceEvent } from '@repo/shared-contracts';
import { beforeEach, describe, expect, mock, test } from 'bun:test';

// Fake Convex: each closePosition call takes the next scripted outcome
// (a value is returned, an Error is thrown) and records its arguments.
const closeCalls: { balanceAdjustment: number; closedOrder?: { orderId: string } }[] = [];
let scripted: Array<unknown> = [];
await mock.module('@repo/trading-database', () => ({
  api: { engine: { closePosition: 'engine:closePosition' } },
  getTradingDatabase: () => ({
    mutation: (
      _ref: unknown,
      args: { balanceAdjustment: number; closedOrder?: { orderId: string } },
    ) => {
      closeCalls.push(args);
      const next = scripted.shift() ?? { ok: true, balance: 0 };
      return next instanceof Error ? Promise.reject(next) : Promise.resolve(next);
    },
  }),
}));

// Fake publisher: capture persistence events instead of touching Redis.
const published: TradingPersistenceEvent[] = [];
await mock.module(
  '../../../../../../../apps/order-execution-engine/src/infrastructure/trade-persistence-event-publisher.ts',
  () => ({
    publishPersistenceEvent: (event: TradingPersistenceEvent) => {
      published.push(event);
      return Promise.resolve();
    },
    disconnectPersistenceEventPublisher: () => Promise.resolve(),
  }),
);

const { handleCloseOrderCommand, settleAndCloseOpenOrder } =
  await import('../../../../../../../apps/order-execution-engine/src/features/orders/close-order.handler.js');
const { prices } =
  await import('../../../../../../../apps/order-execution-engine/src/features/engine-state/live-execution-prices.js');
const { users } =
  await import('../../../../../../../apps/order-execution-engine/src/features/engine-state/trading-users.js');
const { openOrders, closeOrders } =
  await import('../../../../../../../apps/order-execution-engine/src/features/engine-state/open-and-closed-orders.js');
const { ENGINE_CONFIG } = await import('@repo/utils');

const setLivePrice = (bid: number, ask: number, ageMs = 0) => {
  prices.splice(0, prices.length, {
    asset: 'BTC_USDC_PERP',
    price: (bid + ask) / 2,
    bidValue: bid,
    askValue: ask,
    decimal: 8,
    updatedAt: Date.now() - ageMs,
  });
};

const openBuy = (orderId = 'o1') => {
  openOrders.push({
    orderId,
    userId: 'u1',
    symbol: 'btc',
    type: 'buy',
    quantity: 1,
    leverage: 10,
    openPrice: 100_000,
    openTime: new Date(0),
  });
};

const closeManually = async (orderId = 'o1') =>
  JSON.parse(
    String(
      (
        await handleCloseOrderCommand({
          function: 'createCloseOrder',
          userId: 'u1',
          orderId,
          requestId: 'r1',
        })
      ).message,
    ),
  ) as Partial<ClosedOrder> & { error?: string };

beforeEach(() => {
  closeCalls.length = 0;
  published.length = 0;
  scripted = [];
  openOrders.length = 0;
  closeOrders.length = 0;
  users.splice(0, users.length, { userId: 'u1', userEmail: 'a@b.co', balance: 1_000 });
  setLivePrice(101_000, 101_010);
});

describe('handleCloseOrderCommand', () => {
  test('refuses a manual close on a stale market price and keeps the position open', async () => {
    openBuy();
    setLivePrice(101_000, 101_010, ENGINE_CONFIG.MAX_PRICE_AGE_MS + 5_000);

    const res = await closeManually();

    expect(res.error).toContain('Market price unavailable');
    expect(openOrders.map((order) => order.orderId)).toEqual(['o1']);
    expect(closeCalls).toHaveLength(0);
  });

  test('settles a manual close at the fresh bid and writes history in the same mutation', async () => {
    openBuy();
    scripted = [{ ok: true, balance: 2_000 }];

    const res = await closeManually();

    expect(res.closePrice).toBe(101_000);
    expect(res.profitLoss).toBe(1_000);
    expect(openOrders).toHaveLength(0);
    expect(users[0]?.balance).toBe(2_000);
    expect(closeCalls[0]?.closedOrder?.orderId).toBe('o1');
    expect(published[0]?.function).toBe('createCloseOrder');
  });

  test('retries once when the settlement response is lost and reports the close', async () => {
    openBuy();
    scripted = [new Error('fetch failed'), { ok: true, balance: 2_000, alreadyClosed: true }];

    const res = await closeManually();

    expect(res.error).toBeUndefined();
    expect(res.orderId).toBe('o1');
    expect(openOrders).toHaveLength(0);
    expect(users[0]?.balance).toBe(2_000);
  });

  test('fails without touching memory when both settlement attempts throw', async () => {
    openBuy();
    scripted = [new Error('fetch failed'), new Error('fetch failed')];

    const res = await closeManually();

    expect(res.error).toBe('Failed to update balance');
    expect(openOrders).toHaveLength(1);
    expect(users[0]?.balance).toBe(1_000);
  });
});

describe('settleAndCloseOpenOrder', () => {
  test('keeps the in-memory closed-order list bounded', async () => {
    const limit = ENGINE_CONFIG.MAX_IN_MEMORY_CLOSED_ORDERS;
    for (let index = 0; index < limit; index += 1) {
      closeOrders.push({ ...({} as ClosedOrder), orderId: `old-${String(index)}` });
    }
    openBuy('newest');

    const outcome = await settleAndCloseOpenOrder({ orderId: 'newest', userId: 'u1' });

    expect(outcome.success).toBe(true);
    expect(closeOrders).toHaveLength(limit);
    expect(closeOrders[0]?.orderId).toBe('newest');
  });
});

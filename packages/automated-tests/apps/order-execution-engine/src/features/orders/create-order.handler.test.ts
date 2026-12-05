import type { CreateOrderCommand } from '@repo/shared-contracts';
import { beforeEach, describe, expect, mock, test } from 'bun:test';

// Fake Convex: record the reservation and approve it, unless a test scripted
// a thrown transport error for the next call.
const mutations: { margin: number; position: { openPrice: number; orderId: string } }[] = [];
let transportFailures = 0;
await mock.module('@repo/trading-database', () => ({
  api: { engine: { openPosition: 'engine:openPosition' } },
  getTradingDatabase: () => ({
    mutation: (
      _ref: unknown,
      args: { margin: number; position: { openPrice: number; orderId: string } },
    ) => {
      mutations.push(args);
      if (transportFailures > 0) {
        transportFailures -= 1;
        return Promise.reject(new Error('fetch failed'));
      }
      return Promise.resolve({ ok: true, balance: 1_000_000 });
    },
  }),
}));

const { handleCreateOrderCommand } =
  await import('../../../../../../../apps/order-execution-engine/src/features/orders/create-order.handler.js');
const { prices } =
  await import('../../../../../../../apps/order-execution-engine/src/features/engine-state/live-execution-prices.js');
const { users } =
  await import('../../../../../../../apps/order-execution-engine/src/features/engine-state/trading-users.js');
const { openOrders } =
  await import('../../../../../../../apps/order-execution-engine/src/features/engine-state/open-and-closed-orders.js');

const order = (overrides: Partial<CreateOrderCommand> = {}): CreateOrderCommand => ({
  function: 'createOrder',
  userId: 'u1',
  symbol: 'BTC',
  type: 'buy',
  quantity: 1,
  leverage: 10,
  bid: 99_990,
  ask: 100_000,
  slippage: 0.5,
  requestId: 'r1',
  ...overrides,
});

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

const result = async (command: CreateOrderCommand) =>
  JSON.parse(String((await handleCreateOrderCommand(command)).message)) as {
    success: boolean;
    error?: string;
  };

beforeEach(() => {
  mutations.length = 0;
  transportFailures = 0;
  openOrders.length = 0;
  users.splice(0, users.length, { userId: 'u1', userEmail: 'a@b.co', balance: 1_000_000 });
  setLivePrice(99_990, 100_000);
});

describe('handleCreateOrderCommand pricing', () => {
  test('opens at the engine live ask, not the client quote', async () => {
    setLivePrice(100_090, 100_100);
    const res = await result(order({ ask: 100_000 }));
    expect(res.success).toBe(true);
    expect(mutations[0]?.position.openPrice).toBe(100_100);
  });

  test('ignores a client quote that is far better than the market', async () => {
    const res = await result(order({ bid: 0.5, ask: 1, slippage: 0 }));
    expect(res.success).toBe(false);
    expect(res.error).toContain('slippage');
    expect(mutations).toHaveLength(0);
  });

  test('does not let a client quote overwrite the shared market price', async () => {
    await result(order({ bid: 0.5, ask: 1 }));
    expect(prices[0]?.askValue).toBe(100_000);
  });

  test('rejects a buy when the market moved above quoted + slippage', async () => {
    setLivePrice(100_590, 100_600);
    const res = await result(order({ ask: 100_000, slippage: 0.5 }));
    expect(res.success).toBe(false);
    expect(res.error).toContain('0.5% slippage');
  });

  test('applies the default 0.5% slippage when none is sent', async () => {
    setLivePrice(100_490, 100_500);
    expect((await result(order({ slippage: undefined }))).success).toBe(true);
    setLivePrice(100_590, 100_600);
    expect((await result(order({ slippage: undefined }))).success).toBe(false);
  });

  test('sell executes at the live bid and accepts a better price', async () => {
    setLivePrice(101_000, 101_010);
    const res = await result(order({ type: 'sell', bid: 99_990, ask: 100_000 }));
    expect(res.success).toBe(true);
    expect(mutations[0]?.position.openPrice).toBe(101_000);
  });

  test('refuses to trade without a live price', async () => {
    prices.length = 0;
    const res = await result(order());
    expect(res.success).toBe(false);
    expect(res.error).toContain('Market price unavailable');
  });

  test('refuses to trade on a stale price', async () => {
    setLivePrice(99_990, 100_000, 60_000);
    const res = await result(order());
    expect(res.success).toBe(false);
    expect(res.error).toContain('Market price unavailable');
  });

  test('checks take profit against the live execution price', async () => {
    setLivePrice(100_090, 100_100);
    // Above the client ask but below the live ask: invalid for a buy.
    const res = await result(order({ ask: 100_000, takeProfit: 100_050 }));
    expect(res.success).toBe(false);
    expect(res.error).toContain('take profit must be above');
  });
});

describe('handleCreateOrderCommand reservation retry', () => {
  test('retries a lost reservation once with the same order id and opens the position', async () => {
    transportFailures = 1;
    const res = await result(order());
    expect(res.success).toBe(true);
    expect(openOrders).toHaveLength(1);
    const openedId = openOrders[0]?.orderId ?? 'missing';
    expect(mutations.map((call) => call.position.orderId)).toEqual([openedId, openedId]);
  });

  test('reports a database failure without opening the position when the retry also fails', async () => {
    transportFailures = 2;
    const res = await result(order());
    expect(res.success).toBe(false);
    expect(res.error).toBe('Failed to update balance in database');
    expect(openOrders).toHaveLength(0);
  });
});

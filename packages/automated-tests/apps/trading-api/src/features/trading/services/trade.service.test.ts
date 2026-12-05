import { beforeEach, describe, expect, mock, test } from 'bun:test';
import type { Request } from 'express';

// Fake Convex history query: records the page it was asked for.
const historyQueries: Array<{ userId: string; limit?: number; offset?: number }> = [];
await mock.module('@repo/trading-database', () => ({
  api: { orders: { listClosedByUser: 'orders:listClosedByUser' } },
  getTradingDatabase: () => ({
    query: (_ref: unknown, args: { userId: string; limit?: number; offset?: number }) => {
      historyQueries.push(args);
      return Promise.resolve([]);
    },
  }),
}));

const { TradingEngineRpcClient } =
  await import('../../../../../../../../apps/trading-api/src/infrastructure/engine/trading-engine-rpc-client.js');
const { tradeService } =
  await import('../../../../../../../../apps/trading-api/src/features/trading/services/trade.service.js');

// A request whose app carries an engine client backed by a scripted transport.
const requestWithEngine = (reply: (() => Promise<Response>) | Record<string, unknown>): Request =>
  ({
    app: {
      locals: {
        engineClient: new TradingEngineRpcClient(() =>
          typeof reply === 'function' ? reply() : Promise.resolve(Response.json(reply)),
        ),
      },
    },
  }) as unknown as Request;

const engineRejects = (error: string) =>
  requestWithEngine({
    function: 'createOrder',
    message: JSON.stringify({ success: false, error }),
  });

const order = {
  symbol: 'BTC',
  type: 'buy',
  quantity: 1,
  leverage: 10,
  bid: 1,
  ask: 2,
} as const;

beforeEach(() => {
  historyQueries.length = 0;
});

describe('tradeService.createOrder failure classification', () => {
  test.each([
    ['Insufficient balance. Required: $10.00, Available: $1.00', 'rejected'],
    ['Price moved beyond your 0.5% slippage tolerance.', 'rejected'],
    ['Market price unavailable. Please try again in a moment.', 'unavailable'],
    ['Failed to update balance in database', 'internal'],
    ['Failed to create order', 'internal'],
  ])('engine error %p is %p', async (error, reason) => {
    const result = await tradeService.createOrder(engineRejects(error), 'u1', order);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.reason).toBe(reason as 'rejected');
      expect(result.error).toBe(error);
    }
  });

  test('an engine timeout reports the order status as unknown, not cancelled', async () => {
    const timeout = () => {
      const error = new Error('timed out');
      error.name = 'TimeoutError';
      return Promise.reject(error);
    };
    const result = await tradeService.createOrder(requestWithEngine(timeout), 'u1', order);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.reason).toBe('timeout');
      expect(result.message).toContain('status unknown');
      expect(result.message).toContain('open orders');
      expect(result.message).not.toContain('cancelled');
    }
  });
});

describe('tradeService.closeOrder failure classification', () => {
  test('a stale-price refusal is reported as unavailable, a missing order as rejected', async () => {
    const reply = (error: string) =>
      requestWithEngine({ function: 'createCloseOrder', message: JSON.stringify({ error }) });
    const unavailable = await tradeService.closeOrder(
      reply('Market price unavailable. Please try again in a moment.'),
      'u1',
      'o1',
    );
    const missing = await tradeService.closeOrder(reply('Order not found'), 'u1', 'o1');
    expect(!unavailable.ok && unavailable.reason).toBe('unavailable');
    expect(!missing.ok && missing.reason).toBe('rejected');
  });
});

describe('tradeService.getCloseOrders', () => {
  test('passes the validated page to the history query', async () => {
    await tradeService.getCloseOrders({} as Request, 'u1', { limit: 20, offset: 40 });
    await tradeService.getCloseOrders({} as Request, 'u1');
    expect(historyQueries).toEqual([{ userId: 'u1', limit: 20, offset: 40 }, { userId: 'u1' }]);
  });
});

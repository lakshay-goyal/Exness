import type { Call } from '@repo/shared-contracts/automated-tests/apps/web-trading-client/lib/store/api';
import { beforeEach, describe, expect, mock, test } from 'bun:test';

const calls: Call[] = [];
let nextResponse: { data: unknown } | Error = { data: {} };

const respond = async (): Promise<{ data: unknown }> => {
  await Promise.resolve();
  if (nextResponse instanceof Error) throw nextResponse;
  return nextResponse;
};

await mock.module('axios', () => ({
  default: {
    get: (url: string, config?: Call['config']) => {
      calls.push({ method: 'get', url, config });
      return respond();
    },
    post: (url: string, body?: unknown, config?: Call['config']) => {
      calls.push({ method: 'post', url, body, config });
      return respond();
    },
    isAxiosError: (error: unknown) =>
      typeof error === 'object' && error !== null && 'isAxiosError' in error,
  },
}));

const { requestCandles, requestVerifyUser, webTradingGateway } =
  await import('../../../../../../apps/web-trading-client/lib/store/api');

const envelope = (data: unknown) => ({ data: { success: true, data, message: 'Success' } });
const ctx = { token: 'tok' };

beforeEach(() => {
  calls.length = 0;
});

describe('webTradingGateway', () => {
  test('reads the balance inside the envelope and sends the bearer token', async () => {
    nextResponse = envelope({ status: 'success', message: 250.5 });
    expect(await webTradingGateway.fetchBalance(ctx)).toBe(250.5);
    expect(calls[0]?.url).toEndWith('/api/v1/balance');
    expect(calls[0]?.config?.headers?.Authorization).toBe('Bearer tok');
  });

  test('throws when the balance payload is not a success number', async () => {
    nextResponse = envelope({ status: 'error', message: 'User not found' });
    let message = '';
    try {
      await webTradingGateway.fetchBalance(ctx);
    } catch (error) {
      message = (error as Error).message;
    }
    expect(message).toBe('Balance is unavailable');
  });

  test('refuses to call without a token', async () => {
    let message = '';
    try {
      await webTradingGateway.fetchOpenTrades({ token: null });
    } catch (error) {
      message = (error as Error).message;
    }
    expect(message).toBe('You need to sign in.');
    expect(calls).toHaveLength(0);
  });

  test('parses open trades sent as a JSON string and closed trades sent as an array', async () => {
    const open = [{ orderId: 'o1', symbol: 'BTC', type: 'buy', quantity: 1, openPrice: 1 }];
    nextResponse = envelope({ message: JSON.stringify(open) });
    expect(await webTradingGateway.fetchOpenTrades(ctx)).toEqual(open as never);

    const closed = [
      { orderId: 'c1', symbol: 'ETH', type: 'sell', quantity: 1, openPrice: 2, closePrice: 1 },
    ];
    nextResponse = envelope({ message: closed });
    expect(await webTradingGateway.fetchClosedTrades(ctx)).toEqual(closed as never);

    nextResponse = envelope({ message: '' });
    expect(await webTradingGateway.fetchOpenTrades(ctx)).toEqual([]);
  });

  test('returns the created order id', async () => {
    nextResponse = envelope({ message: 'ok', orderId: 'o7' });
    const result = await webTradingGateway.createTrade(
      { symbol: 'BTC', type: 'buy', quantity: 1, leverage: 1, bid: 1, ask: 2 },
      ctx,
    );
    expect(result.orderId).toBe('o7');
    expect(calls[0]?.method).toBe('post');
  });
});

describe('requestCandles', () => {
  test('reads candles nested in the envelope and passes the query as params', async () => {
    nextResponse = envelope({
      data: [{ time: '2026-01-01T00:00:00Z', open: 1, high: 2, low: 0, close: '1.5' }],
    });
    const candles = await requestCandles('BTC', '1m');
    expect(candles[0]).toMatchObject({ close: 1.5, time: 1767225600 });
    expect(calls[0]?.config?.params).toEqual({ symbol: 'BTC', interval: '1m' });
  });

  test('throws when no candle array is present', async () => {
    nextResponse = envelope({});
    let failed = false;
    try {
      await requestCandles('BTC', '1m');
    } catch {
      failed = true;
    }
    expect(failed).toBe(true);
  });
});

describe('requestVerifyUser', () => {
  const axiosError = (status: number) =>
    Object.assign(new Error('x'), { isAxiosError: true, response: { status } });

  test('maps HTTP outcomes', async () => {
    nextResponse = envelope({ exists: true, userId: 'u1' });
    expect(await requestVerifyUser('t')).toEqual({ status: 'valid', userId: 'u1' });
    nextResponse = axiosError(401);
    expect(await requestVerifyUser('t')).toEqual({ status: 'invalid' });
    nextResponse = axiosError(404);
    expect(await requestVerifyUser('t')).toEqual({ status: 'not-ready' });
    const error = console.error;
    console.error = () => undefined;
    nextResponse = axiosError(500);
    expect(await requestVerifyUser('t')).toEqual({ status: 'error' });
    console.error = error;
  });
});

import type {
  Call,
  Routes,
} from '@repo/shared-contracts/automated-tests/packages/trading-api-client/features/trading/trading-api-client';
import { describe, expect, jest, test } from 'bun:test';

import { TradingApiClient } from '../../../../../../trading-api-client/src/features/trading/trading-api-client';

const envelope = (data: unknown): unknown => ({ success: true, data, message: 'Success' });

const errorMessageOf = async (promise: Promise<unknown>): Promise<string | undefined> => {
  try {
    await promise;
  } catch (error) {
    return error instanceof Error ? error.message : String(error);
  }
  return undefined;
};

const makeClient = (
  routeList: Routes,
  accessToken: string | null = 'tok',
): { client: TradingApiClient; calls: Call[] } => {
  const calls: Call[] = [];
  const routes = new Map(routeList);
  const fetcher = (async (input: string | URL | Request, init: RequestInit = {}) => {
    await Promise.resolve();
    const url = input instanceof Request ? input.url : input.toString();
    calls.push({ url, init });
    const path = url.replace('http://api', '').split('?')[0] ?? '';
    const route = routes.get(path);
    if (route === undefined) return new Response('{}', { status: 404 });
    return new Response(JSON.stringify(route.body), { status: route.status ?? 200 });
  }) as typeof fetch;
  return {
    client: new TradingApiClient({
      baseUrl: 'http://api',
      accessToken: () => accessToken,
      fetcher,
    }),
    calls,
  };
};

const headerOf = (call: Call | undefined, name: string): string | undefined =>
  (call?.init.headers as Record<string, string> | undefined)?.[name];

describe('TradingApiClient', () => {
  test('reads the balance from the response envelope', async () => {
    const { client, calls } = makeClient([
      ['/api/v1/balance', { body: envelope({ status: 'success', message: 1234.5 }) }],
    ]);
    expect(await client.fetchBalance()).toBe(1234.5);
    expect(headerOf(calls[0], 'authorization')).toBe('Bearer tok');
  });

  test('throws when the balance is not a number', async () => {
    const { client } = makeClient([['/api/v1/balance', { body: envelope({ status: 'error' }) }]]);
    expect(await errorMessageOf(client.fetchBalance())).toBe('Balance is unavailable');
  });

  test('parses open trades sent as a JSON string and closed trades sent as an array', async () => {
    const open = [{ orderId: 'o1', symbol: 'BTC', type: 'buy', quantity: 1, openPrice: 1 }];
    const closed = [
      { orderId: 'c1', symbol: 'ETH', type: 'sell', quantity: 1, openPrice: 2, closePrice: 1 },
    ];
    const { client } = makeClient([
      ['/api/v1/trade/open', { body: envelope({ message: JSON.stringify(open) }) }],
      ['/api/v1/trade/close', { body: envelope({ message: closed }) }],
    ]);
    expect(await client.fetchOpenTrades()).toEqual(open as never);
    expect(await client.fetchClosedTrades()).toEqual(closed as never);
  });

  test('posts JSON with a real Content-Type header and returns the order id', async () => {
    const { client, calls } = makeClient([
      ['/api/v1/trade/create', { body: envelope({ message: 'ok', orderId: 'o9' }) }],
    ]);
    const result = await client.createTrade({
      symbol: 'BTC',
      type: 'buy',
      quantity: 1,
      leverage: 10,
      bid: 1,
      ask: 2,
    });
    expect(result.orderId).toBe('o9');
    expect(headerOf(calls[0], 'content-type')).toBe('application/json');
    expect(calls[0]?.init.method).toBe('POST');
    expect(JSON.parse(calls[0]?.init.body as string)).toMatchObject({ symbol: 'BTC', quantity: 1 });
  });

  test('reads candles nested in the envelope', async () => {
    const candles = [{ time: 't', open: 1, high: 2, low: 0, close: 1 }];
    const { client, calls } = makeClient([
      ['/api/v1/candles', { body: envelope({ symbol: 'BTC', data: candles }) }],
    ]);
    expect(await client.fetchCandles('BTC', '1m')).toEqual(candles);
    expect(calls[0]?.url).toContain('symbol=BTC&interval=1m');
  });

  test('surfaces the backend error message', async () => {
    const { client } = makeClient([
      [
        '/api/v1/trade/close',
        { status: 400, body: { success: false, message: 'Order not found' } },
      ],
    ]);
    expect(await errorMessageOf(client.closeTrade('x'))).toBe('Order not found');
  });

  // A backend that accepts the request and never answers; it only settles on
  // abort. `started` resolves once the request is on the wire.
  const hangingClient = (): { client: TradingApiClient; started: Promise<void> } => {
    let markStarted = (): void => undefined;
    const started = new Promise<void>((resolve) => {
      markStarted = resolve;
    });
    const client = new TradingApiClient({
      baseUrl: 'http://api',
      accessToken: () => 'tok',
      fetcher: ((_input: string | URL | Request, init: RequestInit = {}) =>
        new Promise<Response>((_resolve, reject) => {
          init.signal?.addEventListener('abort', () => {
            reject(new DOMException('The operation was aborted.', 'AbortError'));
          });
          markStarted();
        })) as typeof fetch,
    });
    return { client, started };
  };

  test('a caller abort (superseded poll) still cancels the request', async () => {
    const { client, started } = hangingClient();
    const controller = new AbortController();
    const pending = errorMessageOf(client.fetchOpenTrades(controller.signal));
    await started;
    controller.abort();
    expect(await pending).toBe('The operation was aborted.');
  });

  test('a read that never answers fails with a timeout instead of hanging', async () => {
    jest.useFakeTimers();
    try {
      const { client, started } = hangingClient();
      const pending = errorMessageOf(client.fetchOpenTrades());
      await started;
      jest.advanceTimersByTime(10_001);
      expect(await pending).toBe('The server took too long to respond. Please try again.');
    } finally {
      jest.useRealTimers();
    }
  });

  test('an order request gets a longer timeout than a read', async () => {
    jest.useFakeTimers();
    try {
      const { client, started } = hangingClient();
      let settled = false;
      const pending = errorMessageOf(client.closeTrade('o1')).finally(() => {
        settled = true;
      });
      await started;
      jest.advanceTimersByTime(10_001);
      await Promise.resolve();
      expect(settled).toBe(false);
      jest.advanceTimersByTime(10_000);
      expect(await pending).toBe('The server took too long to respond. Please try again.');
    } finally {
      jest.useRealTimers();
    }
  });

  test('refuses authenticated calls without a token', async () => {
    const { client, calls } = makeClient([], null);
    expect(await errorMessageOf(client.fetchBalance())).toBe('No active access token');
    expect(calls).toHaveLength(0);
  });
});

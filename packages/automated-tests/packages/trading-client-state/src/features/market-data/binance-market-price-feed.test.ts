import { afterEach, beforeEach, describe, expect, jest, test } from 'bun:test';

import {
  type SocketLike,
  startBinanceMarketPriceFeed,
} from '../../../../../../trading-client-state/src/features/market-data/binance-market-price-feed';
import { makeStore } from '../../test-helpers.ts';

class FakeSocket implements SocketLike {
  onopen: SocketLike['onopen'] = null;
  onmessage: SocketLike['onmessage'] = null;
  onclose: SocketLike['onclose'] = null;
  onerror: SocketLike['onerror'] = null;
  closed = false;
  close(): void {
    this.closed = true;
  }
  emit(symbol: string, bid: number, ask: number): void {
    this.onmessage?.({
      data: JSON.stringify({ stream: 's', data: { s: symbol, b: bid, a: ask } }),
    });
  }
}

describe('startBinanceMarketPriceFeed', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });
  afterEach(() => {
    jest.useRealTimers();
  });

  test('coalesces a burst of ticks into one store update per flush', () => {
    const sockets: FakeSocket[] = [];
    const store = makeStore();
    let updates = 0;
    store.subscribe(() => {
      updates += 1;
    });
    const stop = startBinanceMarketPriceFeed(store.dispatch, {
      flushMs: 100,
      historySampleMs: 10_000,
      createSocket: () => {
        const socket = new FakeSocket();
        sockets.push(socket);
        return socket;
      },
      now: () => 42,
    });

    sockets[0]?.emit('BTCUSDT', 99, 101);
    sockets[0]?.emit('BTCUSDT', 100, 102);
    sockets[0]?.emit('ETHUSDT', 9, 11);
    expect(updates).toBe(0);
    jest.advanceTimersByTime(100);
    expect(updates).toBe(1);

    const { assets } = store.getState().market;
    expect(Object.keys(assets).sort()).toEqual(['BTC_USDC_PERP', 'ETH_USDC_PERP']);
    expect(assets.BTC_USDC_PERP).toMatchObject({ bid: 100, ask: 102, price: 101, lastUpdated: 42 });
    stop();
    expect(sockets[0]?.closed).toBe(true);
  });

  test('ignores malformed messages', () => {
    const socket = new FakeSocket();
    const store = makeStore();
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => undefined);
    const stop = startBinanceMarketPriceFeed(store.dispatch, {
      createSocket: () => socket,
      flushMs: 10,
    });
    socket.onmessage?.({ data: 'not json' });
    socket.onmessage?.({ data: JSON.stringify({ data: { s: 'BTCUSDT', b: 'x', a: 1 } }) });
    jest.advanceTimersByTime(10);
    expect(store.getState().market.assets).toEqual({});
    stop();
    warn.mockRestore();
  });

  test('reconnects with backoff after a drop, and not after stop', () => {
    const sockets: FakeSocket[] = [];
    const store = makeStore();
    const stop = startBinanceMarketPriceFeed(store.dispatch, {
      reconnectBaseMs: 100,
      reconnectMaxMs: 250,
      createSocket: () => {
        const socket = new FakeSocket();
        sockets.push(socket);
        return socket;
      },
    });
    sockets[0]?.onclose?.({});
    jest.advanceTimersByTime(99);
    expect(sockets).toHaveLength(1);
    jest.advanceTimersByTime(1);
    expect(sockets).toHaveLength(2);
    sockets[1]?.onclose?.({});
    jest.advanceTimersByTime(200);
    expect(sockets).toHaveLength(3);
    sockets[2]?.onopen?.({});
    sockets[2]?.onclose?.({});
    jest.advanceTimersByTime(100);
    expect(sockets).toHaveLength(4);

    stop();
    sockets[3]?.onclose?.({});
    jest.advanceTimersByTime(1000);
    expect(sockets).toHaveLength(4);
  });

  test('samples price history on its cadence', () => {
    const socket = new FakeSocket();
    const store = makeStore();
    const stop = startBinanceMarketPriceFeed(store.dispatch, {
      createSocket: () => socket,
      flushMs: 10,
      historySampleMs: 1000,
    });
    socket.emit('BTCUSDT', 99, 101);
    jest.advanceTimersByTime(1000);
    expect(store.getState().market.history.BTC_USDC_PERP?.samples.length).toBeGreaterThanOrEqual(1);
    stop();
  });
});

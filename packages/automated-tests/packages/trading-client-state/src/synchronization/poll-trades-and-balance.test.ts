import { afterEach, beforeEach, expect, jest, test } from 'bun:test';

import { startTradeAndBalancePolling } from '../../../../../trading-client-state/src/synchronization/poll-trades-and-balance';
import { makeFakeGateway, makeStore, signIn } from '../test-helpers.ts';

beforeEach(() => {
  jest.useFakeTimers();
});
afterEach(() => {
  jest.useRealTimers();
});

test('polls balance, open and closed orders on its interval until stopped', () => {
  const gateway = makeFakeGateway();
  const store = makeStore(gateway);
  signIn(store);
  const stop = startTradeAndBalancePolling(store.dispatch, { pollMs: 1000 });
  jest.advanceTimersByTime(0);
  expect(gateway.contexts).toHaveLength(3);
  stop();
  jest.advanceTimersByTime(5000);
  expect(gateway.contexts).toHaveLength(3);
});

test('stop aborts requests still in flight', () => {
  const gateway = makeFakeGateway();
  const signals: AbortSignal[] = [];
  gateway.fetchOpenTrades = async ({ signal }) => {
    if (signal !== undefined) signals.push(signal);
    return new Promise(() => undefined);
  };
  const store = makeStore(gateway);
  signIn(store);
  const stop = startTradeAndBalancePolling(store.dispatch, { pollMs: 1000 });
  jest.advanceTimersByTime(0);
  stop();
  expect(signals[0]?.aborted).toBe(true);
});

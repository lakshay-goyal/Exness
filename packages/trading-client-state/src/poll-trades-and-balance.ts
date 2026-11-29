import type { TradeAndBalancePollingOptions } from '@repo/shared-contracts/trading-client-state/poll-trades-and-balance';

import { fetchBalance } from './slices/account-balance-slice';
import { fetchClosedOrders, fetchOpenOrders } from './slices/trade-orders-slice';
import type { TradingDispatch } from './trading-store-contracts';

/**
 * Polls trades and balance in the background. Polls never flip the UI back
 * to a loading state (lists reconcile so unchanged rows keep identity). The
 * returned stop function aborts requests still in flight.
 */
export const startTradeAndBalancePolling = (
  dispatch: TradingDispatch,
  { pollMs = 3000, initialDelayMs = 0 }: TradeAndBalancePollingOptions = {},
): (() => void) => {
  const inflight = new Set<{ abort: () => void }>();
  const track = (request: { abort: () => void } & Promise<unknown>): void => {
    inflight.add(request);
    request.finally(() => inflight.delete(request)).catch(() => undefined);
  };
  const refresh = (): void => {
    track(dispatch(fetchOpenOrders()));
    track(dispatch(fetchClosedOrders()));
    track(dispatch(fetchBalance()));
  };

  const kickoff = setTimeout(refresh, initialDelayMs);
  const interval = setInterval(refresh, pollMs);

  return () => {
    clearTimeout(kickoff);
    clearInterval(interval);
    for (const request of inflight) request.abort();
    inflight.clear();
  };
};

export type { TradeAndBalancePollingOptions } from '@repo/shared-contracts/trading-client-state/poll-trades-and-balance';

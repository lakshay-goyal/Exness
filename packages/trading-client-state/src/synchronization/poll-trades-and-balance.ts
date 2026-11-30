import type { TradeAndBalancePollingOptions } from '@repo/shared-contracts/trading-client-state/synchronization/poll-trades-and-balance';
import { CLIENT_MARKET_CONFIG } from '@repo/utils/constants';

import { fetchBalance } from '../features/account/account-balance-slice';
import { fetchClosedOrders, fetchOpenOrders } from '../features/orders/trade-orders-slice';
import type { TradingDispatch } from '../store/trading-store-contracts';

/**
 * Polls trades and balance in the background. Polls never flip the UI back
 * to a loading state (lists reconcile so unchanged rows keep identity). The
 * returned stop function aborts requests still in flight.
 */
export const startTradeAndBalancePolling = (
  dispatch: TradingDispatch,
  { pollMs = CLIENT_MARKET_CONFIG.POLL_MS, initialDelayMs = 0 }: TradeAndBalancePollingOptions = {},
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

export type { TradeAndBalancePollingOptions } from '@repo/shared-contracts/trading-client-state/synchronization/poll-trades-and-balance';

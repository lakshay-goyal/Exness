import { TradingApiClient } from '@repo/api-client';
import type { TradingGateway } from '@repo/state';
import type { Candle as BackendCandle, CandleInterval } from '@repo/types';

import { BACKEND_URL } from './auth-client';
import { getMobileAccessToken } from './mobile-auth-api';

export type { BackendCandle, CandleInterval };

/**
 * Mobile tokens live in SecureStore and refresh themselves, so the client asks
 * `getMobileAccessToken` on every call instead of trusting the store's copy.
 */
const tradingApiClient = new TradingApiClient({
  baseUrl: BACKEND_URL,
  accessToken: getMobileAccessToken,
});

/** The `@repo/state` backend port for mobile. */
export const mobileTradingGateway: TradingGateway = {
  fetchBalance: ({ signal }) => tradingApiClient.fetchBalance(signal),
  fetchOpenTrades: ({ signal }) => tradingApiClient.fetchOpenTrades(signal),
  fetchClosedTrades: ({ signal }) => tradingApiClient.fetchClosedTrades(signal),
  createTrade: (payload) => tradingApiClient.createTrade(payload),
  closeTrade: async (orderId) => {
    await tradingApiClient.closeTrade(orderId);
  },
};

export function fetchCandles(symbol: string, interval: CandleInterval): Promise<BackendCandle[]> {
  return tradingApiClient.fetchCandles(symbol, interval);
}

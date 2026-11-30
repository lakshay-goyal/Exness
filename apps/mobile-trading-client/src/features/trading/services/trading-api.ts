import type { Candle as BackendCandle, CandleInterval } from '@repo/shared-contracts';
import { TradingApiClient } from '@repo/trading-api-client';
import type { TradingApiGateway } from '@repo/trading-client-state';

import { BACKEND_URL } from '../../auth/services/auth-client';
import { getMobileAccessToken } from '../../auth/services/mobile-auth-api';

export type { BackendCandle, CandleInterval };

/**
 * Mobile tokens live in SecureStore and refresh themselves, so the client asks
 * `getMobileAccessToken` on every call instead of trusting the store's copy.
 */
const tradingApiClient = new TradingApiClient({
  baseUrl: BACKEND_URL,
  accessToken: getMobileAccessToken,
});

/** The `@repo/trading-client-state` backend port for mobile. */
export const mobileTradingGateway: TradingApiGateway = {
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

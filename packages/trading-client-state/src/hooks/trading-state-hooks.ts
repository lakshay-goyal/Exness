import { useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import {
  type BinanceMarketPriceFeedOptions,
  startBinanceMarketPriceFeed,
} from '../features/market-data/binance-market-price-feed';
import type { TradingDispatch, TradingState } from '../store/trading-store-contracts';
import {
  startTradeAndBalancePolling,
  type TradeAndBalancePollingOptions,
} from '../synchronization/poll-trades-and-balance';

/** Typed hooks for components that only read shared state. Apps with extra slices type their own. */
const useTradingDispatch = useDispatch.withTypes<TradingDispatch>();
const useTradingSelector = useSelector.withTypes<TradingState>();

/** Runs the live market feed while `enabled`. Options are read when the feed (re)starts. */
export const useBinanceMarketPriceFeed = (
  enabled: boolean,
  options?: BinanceMarketPriceFeedOptions,
): void => {
  const dispatch = useTradingDispatch();
  const optionsRef = useRef(options);
  optionsRef.current = options;
  useEffect(() => {
    if (!enabled) return undefined;
    return startBinanceMarketPriceFeed(dispatch, optionsRef.current);
  }, [dispatch, enabled]);
};

const selectSessionKey = (state: TradingState): string | null =>
  state.session.status === 'authenticated'
    ? `${state.session.user?.id ?? ''}:${state.session.token ?? ''}`
    : null;

/**
 * Polls trades + balance for the signed-in session. Restarts when the session
 * changes (new user or token) and stops while `paused` (e.g. app backgrounded).
 */
export const useTradeAndBalancePolling = (
  options: TradeAndBalancePollingOptions & { paused?: boolean } = {},
): void => {
  const dispatch = useTradingDispatch();
  const sessionKey = useTradingSelector(selectSessionKey);
  const paused = options.paused ?? false;
  const optionsRef = useRef(options);
  optionsRef.current = options;
  useEffect(() => {
    if (sessionKey === null || paused) return undefined;
    return startTradeAndBalancePolling(dispatch, optionsRef.current);
  }, [dispatch, sessionKey, paused]);
};

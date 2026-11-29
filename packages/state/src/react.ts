import { useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { type MarketFeedOptions, startMarketFeed } from './market-feed';
import { startTradeSync, type TradeSyncOptions } from './trade-sync';
import type { TradingDispatch, TradingState } from './types';

/** Typed hooks for components that only read shared state. Apps with extra slices type their own. */
export const useTradingDispatch = useDispatch.withTypes<TradingDispatch>();
export const useTradingSelector = useSelector.withTypes<TradingState>();

/** Runs the live market feed while `enabled`. Options are read when the feed (re)starts. */
export const useMarketFeed = (enabled: boolean, options?: MarketFeedOptions): void => {
  const dispatch = useTradingDispatch();
  const optionsRef = useRef(options);
  optionsRef.current = options;
  useEffect(() => {
    if (!enabled) return undefined;
    return startMarketFeed(dispatch, optionsRef.current);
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
export const useTradeSync = (options: TradeSyncOptions & { paused?: boolean } = {}): void => {
  const dispatch = useTradingDispatch();
  const sessionKey = useTradingSelector(selectSessionKey);
  const paused = options.paused ?? false;
  const optionsRef = useRef(options);
  optionsRef.current = options;
  useEffect(() => {
    if (sessionKey === null || paused) return undefined;
    return startTradeSync(dispatch, optionsRef.current);
  }, [dispatch, sessionKey, paused]);
};

import {
  combineReducers,
  configureStore,
  type Reducer,
  type UnknownAction,
} from '@reduxjs/toolkit';
import type { TradingStore } from '@repo/shared-contracts/trading-client-state/store/create-trading-store';

import account from '../features/account/account-balance-slice';
import market from '../features/market-data/market-quotes-slice';
import ticket from '../features/order-ticket/order-ticket-draft-slice';
import trades from '../features/orders/trade-orders-slice';
import session from '../features/session/authenticated-session-slice';
import type {
  TradingApiGateway,
  TradingThunkDependencies,
} from '../shared/api/trading-api-gateway';
import type { TradingState } from './trading-store-contracts';

/** Shared slices. Apps spread these into `combineReducers` next to app-only slices. */
export const tradingReducers = { session, account, market, trades, ticket };

/** Root reducer for an app with no slices of its own (mobile, tests). */
export const tradingRootReducer = combineReducers(tradingReducers);

/**
 * One configured store for any client. Thunks reach the backend only through
 * `gateway` (the thunk extra argument), so the same slices run on web, mobile
 * and in tests. `reducer` must contain `tradingReducers`; pass extra slices
 * with `combineReducers({ ...tradingReducers, ui })`.
 */
export const createTradingStore = <S extends TradingState>(
  gateway: TradingApiGateway,
  reducer: Reducer<S, UnknownAction, Partial<S>>,
): TradingStore<S> => {
  const extra: TradingThunkDependencies = { gateway };
  return configureStore({
    reducer,
    middleware: (getDefault) =>
      getDefault({
        thunk: { extraArgument: extra },
        // The market slice is rewritten several times a second; the dev-only
        // immutability / serializability walks would dominate frame time.
        immutableCheck: { ignoredPaths: ['market'] },
        serializableCheck: { ignoredPaths: ['market'] },
      }),
  });
};

export type { TradingStore } from '@repo/shared-contracts/trading-client-state/store/create-trading-store';

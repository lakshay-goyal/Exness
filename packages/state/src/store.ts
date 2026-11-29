import {
  combineReducers,
  configureStore,
  type Reducer,
  type Store,
  type ThunkDispatch,
  type UnknownAction,
} from '@reduxjs/toolkit';
import type { TradingGateway, ThunkExtra } from './gateway';
import account from './slices/account';
import market from './slices/market';
import session from './slices/session';
import ticket from './slices/ticket';
import trades from './slices/trades';
import type { TradingState } from './types';

/** Shared slices. Apps spread these into `combineReducers` next to app-only slices. */
export const tradingReducers = { session, account, market, trades, ticket };

/** Root reducer for an app with no slices of its own (mobile, tests). */
export const tradingRootReducer = combineReducers(tradingReducers);

/** A configured store whose dispatch runs the shared thunks. */
export type TradingStore<S extends TradingState = TradingState> = Store<S> & {
  dispatch: ThunkDispatch<S, ThunkExtra, UnknownAction>;
};

/**
 * One configured store for any client. Thunks reach the backend only through
 * `gateway` (the thunk extra argument), so the same slices run on web, mobile
 * and in tests. `reducer` must contain `tradingReducers`; pass extra slices
 * with `combineReducers({ ...tradingReducers, ui })`.
 */
export const createTradingStore = <S extends TradingState>(
  gateway: TradingGateway,
  reducer: Reducer<S, UnknownAction, Partial<S>>,
): TradingStore<S> => {
  const extra: ThunkExtra = { gateway };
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

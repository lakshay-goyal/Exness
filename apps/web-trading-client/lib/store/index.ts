import { combineReducers } from '@reduxjs/toolkit';
import { createTradingStore, tradingReducers } from '@repo/trading-client-state';

import { webTradingGateway } from './api';
import ui from './slices/uiSlice';

/** Shared trading slices from `@repo/trading-client-state` plus the web-only `ui` slice. */
const rootReducer = combineReducers({ ...tradingReducers, ui });

export const makeStore = () => createTradingStore(webTradingGateway, rootReducer);

export type {
  AppDispatch,
  AppStore,
  RootState,
} from '@repo/shared-contracts/web-trading-client/lib/store/index';

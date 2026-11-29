import { combineReducers } from '@reduxjs/toolkit';
import { createTradingStore, tradingReducers } from '@repo/state';

import { webTradingGateway } from './api';
import ui from './slices/uiSlice';

/** Shared trading slices from `@repo/state` plus the web-only `ui` slice. */
const rootReducer = combineReducers({ ...tradingReducers, ui });

export const makeStore = () => createTradingStore(webTradingGateway, rootReducer);

export type { AppDispatch, AppStore, RootState } from '@repo/types/web/lib/store/index';

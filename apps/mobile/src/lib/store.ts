import { createTradingStore, tradingRootReducer } from '@repo/state';
import type { AppDispatch, RootState } from '@repo/types/mobile/lib/store';
import { useDispatch, useSelector } from 'react-redux';

import { mobileTradingGateway } from './trading-api';

/** Mobile has no app-only slices: the shared `@repo/state` reducers are the whole store. */
export const makeStore = () => createTradingStore(mobileTradingGateway, tradingRootReducer);

export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();

export type { AppDispatch, AppStore, RootState } from '@repo/types/mobile/lib/store';

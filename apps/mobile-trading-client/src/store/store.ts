import type {
  AppDispatch,
  RootState,
} from '@repo/shared-contracts/mobile-trading-client/store/store';
import { createTradingStore, tradingRootReducer } from '@repo/trading-client-state';
import { useDispatch, useSelector } from 'react-redux';

import { mobileTradingGateway } from '../features/trading/services/trading-api';

/** Mobile has no app-only slices: the shared `@repo/trading-client-state` reducers are the whole store. */
export const makeStore = () => createTradingStore(mobileTradingGateway, tradingRootReducer);

export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();

export type {
  AppDispatch,
  RootState,
} from '@repo/shared-contracts/mobile-trading-client/store/store';

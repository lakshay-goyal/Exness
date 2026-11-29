import type { TradingStore } from '@repo/types/state/store';
import type { TradingState } from '@repo/types/state/types';

export type AppStore = TradingStore;
export type RootState = TradingState;
export type AppDispatch = AppStore['dispatch'];

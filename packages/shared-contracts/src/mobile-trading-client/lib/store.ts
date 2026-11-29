import type { TradingStore } from '@repo/shared-contracts/trading-client-state/create-trading-store';
import type { TradingState } from '@repo/shared-contracts/trading-client-state/trading-store-contracts';

export type AppStore = TradingStore;
export type RootState = TradingState;
export type AppDispatch = AppStore['dispatch'];

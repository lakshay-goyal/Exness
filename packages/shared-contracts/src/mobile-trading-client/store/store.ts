import type { TradingStore } from '@repo/shared-contracts/trading-client-state/store/create-trading-store';
import type { TradingState } from '@repo/shared-contracts/trading-client-state/store/trading-store-contracts';

type AppStore = TradingStore;
export type RootState = TradingState;
export type AppDispatch = AppStore['dispatch'];

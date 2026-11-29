import type { TradingStore } from '@repo/shared-contracts/trading-client-state/create-trading-store';
import type { TradingState } from '@repo/shared-contracts/trading-client-state/trading-store-contracts';
import type { UiState } from '@repo/shared-contracts/web-trading-client/lib/store/slices/uiSlice';

export type AppStore = TradingStore<RootState>;
export type RootState = TradingState & { ui: UiState };
export type AppDispatch = AppStore['dispatch'];

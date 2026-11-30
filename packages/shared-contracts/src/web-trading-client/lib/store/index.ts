import type { TradingStore } from '@repo/shared-contracts/trading-client-state/store/create-trading-store';
import type { TradingState } from '@repo/shared-contracts/trading-client-state/store/trading-store-contracts';
import type { UiState } from '@repo/shared-contracts/web-trading-client/lib/store/slices/uiSlice';

type AppStore = TradingStore<RootState>;
export type RootState = TradingState & { ui: UiState };
export type AppDispatch = AppStore['dispatch'];

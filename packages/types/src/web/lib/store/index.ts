import type { TradingStore } from '@repo/types/state/store';
import type { TradingState } from '@repo/types/state/types';
import type { UiState } from '@repo/types/web/lib/store/slices/uiSlice';

export type AppStore = TradingStore<RootState>;
export type RootState = TradingState & { ui: UiState };
export type AppDispatch = AppStore['dispatch'];

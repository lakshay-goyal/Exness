import { createSlice, isAnyOf, type PayloadAction } from '@reduxjs/toolkit';
import { sessionEnded, sessionStarted, type TradeSelection } from '@repo/state';
import type { OrdersTab, UiState } from '@repo/types/web/lib/store/slices/uiSlice';

import type { NavKey } from '@/components/dashboard/Sidebar';
import type { Timeframe } from '@/components/dashboard/types';

const initialState: UiState = {
  timeframe: '1m',
  sidebarCollapsed: false,
  mobileNavOpen: false,
  activeNav: 'dashboard',
  ordersTab: 'open',
  selectedTrade: null,
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    timeframeChanged(state, action: PayloadAction<Timeframe>) {
      state.timeframe = action.payload;
    },
    sidebarToggled(state) {
      state.sidebarCollapsed = !state.sidebarCollapsed;
    },
    mobileNavSet(state, action: PayloadAction<boolean>) {
      state.mobileNavOpen = action.payload;
    },
    navChanged(state, action: PayloadAction<NavKey>) {
      state.activeNav = action.payload;
    },
    ordersTabChanged(state, action: PayloadAction<OrdersTab>) {
      state.ordersTab = action.payload;
    },
    tradeSelected(state, action: PayloadAction<TradeSelection | null>) {
      state.selectedTrade = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder.addMatcher(isAnyOf(sessionStarted, sessionEnded), (state) => {
      state.selectedTrade = null;
      state.mobileNavOpen = false;
    });
  },
});

export const {
  timeframeChanged,
  sidebarToggled,
  mobileNavSet,
  navChanged,
  ordersTabChanged,
  tradeSelected,
} = uiSlice.actions;
export default uiSlice.reducer;

export type { OrdersTab } from '@repo/types/web/lib/store/slices/uiSlice';

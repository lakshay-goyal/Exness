import type { TradeSelection } from '@repo/shared-contracts/trading-client-state/shared/models/trading-view-models';
import type { NavKey } from '@repo/shared-contracts/web-trading-client/components/dashboard/markets/Sidebar';
import type { Timeframe } from '@repo/shared-contracts/web-trading-client/components/dashboard/shared/types';

export type OrdersTab = 'open' | 'closed';

export interface UiState {
  timeframe: Timeframe;
  sidebarCollapsed: boolean;
  mobileNavOpen: boolean;
  activeNav: NavKey;
  ordersTab: OrdersTab;
  selectedTrade: TradeSelection | null;
}

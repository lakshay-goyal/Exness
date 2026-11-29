import type { TradeSelection } from '@repo/shared-contracts/trading-client-state/trading-view-models';
import type { NavKey } from '@repo/shared-contracts/web-trading-client/components/dashboard/Sidebar';
import type { Timeframe } from '@repo/shared-contracts/web-trading-client/components/dashboard/types';

export type OrdersTab = 'open' | 'closed';

export interface UiState {
  timeframe: Timeframe;
  sidebarCollapsed: boolean;
  mobileNavOpen: boolean;
  activeNav: NavKey;
  ordersTab: OrdersTab;
  selectedTrade: TradeSelection | null;
}

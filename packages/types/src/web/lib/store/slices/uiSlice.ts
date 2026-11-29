import type { TradeSelection } from '@repo/types/state/model';
import type { NavKey } from '@repo/types/web/components/dashboard/Sidebar';
import type { Timeframe } from '@repo/types/web/components/dashboard/types';

export type OrdersTab = 'open' | 'closed';

export interface UiState {
  timeframe: Timeframe;
  sidebarCollapsed: boolean;
  mobileNavOpen: boolean;
  activeNav: NavKey;
  ordersTab: OrdersTab;
  selectedTrade: TradeSelection | null;
}

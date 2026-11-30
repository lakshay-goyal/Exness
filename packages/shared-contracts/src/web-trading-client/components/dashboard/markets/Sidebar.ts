import type {
  CryptoAsset,
  OpenOrder,
  PriceHistory,
} from '@repo/shared-contracts/trading-client-state/shared/models/trading-view-models';
import type { ComponentType } from 'react';

export type NavKey = 'dashboard' | 'chart' | 'trade' | 'positions' | 'docs';

export interface NavItem {
  key: NavKey;
  label: string;
  icon: ComponentType<{ className?: string }>;
  /** In-page anchor or route. */
  href: string;
  badge?: string;
}

export interface SidebarProps {
  collapsed: boolean;
  onToggleCollapsed: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  active: NavKey;
  onNavigate: (key: NavKey) => void;
  email?: string | null;
  onLogout: () => void;
  assets: CryptoAsset[];
  history: PriceHistory;
  selectedSymbol?: string;
  onSelectAsset: (asset: CryptoAsset) => void;
  positions: OpenOrder[];
}

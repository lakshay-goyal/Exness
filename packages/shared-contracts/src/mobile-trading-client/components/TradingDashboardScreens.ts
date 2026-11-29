import type {
  CloseOrder,
  CryptoAsset,
  OpenOrder,
} from '@repo/shared-contracts/trading-client-state/trading-view-models';

export type IconName =
  | 'apps'
  | 'arrowDown'
  | 'arrowUp'
  | 'buy'
  | 'check'
  | 'clock'
  | 'compass'
  | 'expand'
  | 'home'
  | 'profile'
  | 'search'
  | 'swap';

export interface DashboardActions {
  onLogout: () => void;
}

export interface ChartPoint {
  value: number;
  dataPointText: string;
  date: string;
  label?: string;
  labelTextStyle?: {
    color: string;
    fontSize: number;
    width: number;
  };
}

export type TradeKind = 'open' | 'closed';

export type SelectedTradeDetails =
  | { status: 'open'; trade: OpenOrder; asset: CryptoAsset | null }
  | { status: 'closed'; trade: CloseOrder };

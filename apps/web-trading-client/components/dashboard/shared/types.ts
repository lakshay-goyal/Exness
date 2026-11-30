import type { Timeframe } from '@repo/shared-contracts/web-trading-client/components/dashboard/shared/types';
export type {
  CloseOrder,
  CryptoAsset,
  OpenOrder,
  PriceHistory,
  TradeSelection,
} from '@repo/trading-client-state';

export const TIMEFRAMES: Array<{ value: Timeframe; label: string }> = [
  { value: '1m', label: '1m' },
  { value: '5m', label: '5m' },
  { value: '15m', label: '15m' },
  { value: '30m', label: '30m' },
  { value: '1h', label: '1h' },
  { value: '4h', label: '4h' },
  { value: '1d', label: '1D' },
];

export const intervalSeconds: Record<Timeframe, number> = {
  '1m': 60,
  '5m': 5 * 60,
  '15m': 15 * 60,
  '30m': 30 * 60,
  '1h': 60 * 60,
  '4h': 4 * 60 * 60,
  '1d': 24 * 60 * 60,
};

export type { Timeframe } from '@repo/shared-contracts/web-trading-client/components/dashboard/shared/types';

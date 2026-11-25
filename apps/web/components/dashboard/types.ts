export interface OpenOrder {
  id: string;
  symbol: string;
  type: string;
  volume: number;
  leverage: number;
  openPrice: number;
  currentPrice: number;
  openTime: string;
  takeProfit?: number | null;
  stopLoss?: number | null;
  slippage?: number | null;
  pnl: number;
  status: 'open';
}

export interface CloseOrder {
  id: string;
  symbol: string;
  type: string;
  volume: number;
  leverage: number;
  openPrice: number;
  closePrice: number;
  openTime: string;
  closeTime: string;
  takeProfit?: number | null;
  stopLoss?: number | null;
  slippage?: number | null;
  pnl: number;
  closeReason?: string | null;
  status: 'closed';
}

export type TradeSelection = {
  id: string;
  status: 'open' | 'closed';
};

export type CryptoAsset = {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  signal: 'buy' | 'sell';
  bid: number;
  ask: number;
  lastUpdated?: number;
};

export type Timeframe = '1m' | '5m' | '15m' | '30m' | '1h' | '4h' | '1d';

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

/** Session statistics derived from the live stream (first seen price + rolling samples). */
export type PriceHistory = Record<string, { open: number; samples: number[] }>;

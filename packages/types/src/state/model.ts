export type TradeSide = 'Buy' | 'Sell';

export interface OpenOrder {
  id: string;
  symbol: string;
  type: TradeSide;
  volume: number;
  leverage: number;
  openPrice: number;
  /** Exit price: bid for Buy, ask for Sell. Re-marked from the live quote by selectors. */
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
  type: TradeSide;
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

export interface TradeSelection {
  id: string;
  status: 'open' | 'closed';
}

export interface CryptoAsset {
  symbol: string;
  name: string;
  /** Mid price. */
  price: number;
  change: number;
  changePercent: number;
  signal: 'buy' | 'sell';
  bid: number;
  ask: number;
  lastUpdated?: number;
}

export type PriceHistory = Record<string, { open: number; samples: number[] }>;

export interface MarketTick {
  symbol: string;
  price: number;
  bid: number;
  ask: number;
  /** Local receive time (ms). */
  at: number;
}

export interface SessionUser {
  id: string;
  email: string;
  name?: string;
  image?: string | null;
  hasMobilePin?: boolean;
}

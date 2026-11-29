export const supportedSymbols = ['btc', 'sol', 'eth'] as const;
export type SupportedSymbol = (typeof supportedSymbols)[number];

export type SupportedMarketAsset = 'BTC_USDC_PERP' | 'ETH_USDC_PERP' | 'SOL_USDC_PERP';

export type OrderSide = 'buy' | 'sell';

export const closeReasons = ['manual', 'take_profit', 'stop_loss'] as const;
export type CloseReason = (typeof closeReasons)[number];

export type CandleInterval = '1m' | '5m' | '15m' | '30m' | '1h' | '4h' | '1d';

export interface TradingUser {
  userId: string;
  userEmail: string;
  balance: number;
}

export interface PriceUpdate {
  asset: string;
  price: number;
  bidValue: number;
  askValue: number;
  decimal: number;
  /** Epoch ms when the engine received this quote from the market feed. */
  updatedAt?: number;
}

export interface OpenOrder {
  userId: string;
  orderId: string;
  symbol: SupportedSymbol;
  type: OrderSide;
  quantity: number;
  leverage: number;
  takeProfit?: number | null;
  stopLoss?: number | null;
  stippage?: number | null;
  openPrice: number;
  openTime: Date;
}

export interface ClosedOrder {
  orderId: string;
  userId: string;
  symbol: SupportedSymbol;
  type: OrderSide;
  quantity: number;
  leverage: number;
  takeProfit?: number | null;
  stopLoss?: number | null;
  stippage?: number | null;
  openPrice: number;
  closePrice: number;
  openTime: Date;
  closeTime: Date;
  profitLoss: number;
  closeReason?: CloseReason;
}

export interface ClosedOrderResponse extends Omit<ClosedOrder, 'openTime' | 'closeTime'> {
  openTime: string | Date;
  closeTime: string | Date;
  status?: 'closed';
}

export interface BackendOpenTrade {
  orderId: string;
  symbol: string;
  type: OrderSide;
  quantity: number;
  leverage?: number;
  openPrice: number;
  currentPrice?: number;
  marketPrice?: number;
  bidPrice?: number;
  askPrice?: number;
  openTime?: string;
  takeProfit?: number | null;
  stopLoss?: number | null;
  slippage?: number | null;
  stippage?: number | null;
  status?: 'open';
}

export interface BackendClosedTrade {
  orderId: string;
  symbol: string;
  type: OrderSide;
  quantity: number;
  leverage?: number;
  openPrice: number;
  closePrice: number;
  openTime?: string;
  closeTime?: string;
  profitLoss?: number;
  takeProfit?: number | null;
  stopLoss?: number | null;
  slippage?: number | null;
  stippage?: number | null;
  closeReason?: string | null;
  status?: 'closed';
}

export interface Candle {
  time: string;
  open: string | number;
  high: string | number;
  low: string | number;
  close: string | number;
  volume?: string | number;
  tradeCount?: string | number;
}

export interface CreateTradePayload {
  symbol: string;
  type: OrderSide;
  quantity: number;
  leverage: number;
  bid: number;
  ask: number;
  slippage?: number;
  takeProfit?: number;
  stopLoss?: number;
}

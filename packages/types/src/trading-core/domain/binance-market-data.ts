export type BinanceSymbol = 'btcusdt' | 'ethusdt' | 'solusdt';

export interface ParsedLivePrice {
  asset: string;
  symbol: string;
  bid: number;
  ask: number;
  price: number;
}

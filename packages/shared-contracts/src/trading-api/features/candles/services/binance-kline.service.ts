export interface Candle {
  time: string;
  open: string | number;
  high: string | number;
  low: string | number;
  close: string | number;
  volume?: string | number;
  tradeCount?: string | number;
}

interface BinanceKlineResponse {
  ok: true;
  data: {
    symbol: string;
    interval: string;
    from: string;
    to: string;
    count: number;
    data: Candle[];
  };
}

interface BinanceKlineError {
  ok: false;
  error: string;
  allowedIntervals: string[];
}

export type KlineResult = BinanceKlineResponse | BinanceKlineError;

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

/** Optional window for a candle request; omitted values fall back to the interval's default range. */
export interface CandleWindow {
  limit?: number | undefined;
  startTime?: number | undefined;
  endTime?: number | undefined;
}

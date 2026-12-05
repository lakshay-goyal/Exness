import { BinanceKlinesResponseSchema } from '@repo/runtime-validation/binance';
import type { BinanceKlineItem } from '@repo/shared-contracts/runtime-validation';
import type {
  Candle,
  CandleWindow,
  KlineResult,
} from '@repo/shared-contracts/trading-api/features/candles/services/binance-kline.service';
import {
  BINANCE_CONFIG,
  BINANCE_SYMBOL_MAPPING,
  CANDLE_CONFIG,
  CANDLE_INTERVALS,
} from '@repo/utils/constants';

const allowedIntervals: string[] = [...CANDLE_INTERVALS];
/** A hung Binance request must not hold the API request open indefinitely. */
const BINANCE_REQUEST_TIMEOUT_MS = 10_000;

// Binance Kline API response item
// [openTime, open, high, low, close, volume, closeTime, quoteVolume, trades, takerBuyBase, takerBuyQuote, ignore]
// Binance is an external system: its payload is parsed, not trusted.
class BinanceKlineService {
  private readonly baseUrl = BINANCE_CONFIG.FUTURES_API_BASE;

  /** Maps a client symbol to one of the supported Binance markets; null for anything else, so arbitrary symbols are never proxied. */
  mapToBinanceSymbol(inputSymbol: string): string | null {
    const upperSymbol = inputSymbol.toUpperCase();
    if (BINANCE_SYMBOL_MAPPING[upperSymbol]) {
      return BINANCE_SYMBOL_MAPPING[upperSymbol];
    }
    if (upperSymbol.includes('BTC')) return 'BTCUSDT';
    if (upperSymbol.includes('ETH')) return 'ETHUSDT';
    if (upperSymbol.includes('SOL')) return 'SOLUSDT';
    return null;
  }

  mapInterval(interval: string): string {
    return allowedIntervals.includes(interval) ? interval : '1m';
  }

  private getTimeRange(interval: string): { startTime: number; endTime: number; limit: number } {
    const now = Date.now();
    const endTime = now;
    const ranges: Readonly<Record<string, { days: number; limit: number }>> =
      CANDLE_CONFIG.TIME_RANGES;
    const range = ranges[interval] ?? {
      days: CANDLE_CONFIG.DEFAULT_LOOKBACK_DAYS,
      limit: CANDLE_CONFIG.DEFAULT_LIMIT,
    };
    const startTime = now - range.days * 24 * 60 * 60 * 1000;
    return { startTime, endTime, limit: Math.min(range.limit, CANDLE_CONFIG.MAX_KLINES) };
  }

  private transformKlineData(kline: BinanceKlineItem): Candle {
    const [
      openTime,
      open,
      high,
      low,
      close,
      volume,
      _closeTime,
      _quoteAssetVolume,
      numberOfTrades,
    ] = kline;

    return {
      time: new Date(openTime).toISOString(),
      open,
      high,
      low,
      close,
      volume,
      tradeCount: numberOfTrades,
    };
  }

  async getCandles(
    symbol: string,
    interval: string,
    window: CandleWindow = {},
  ): Promise<KlineResult> {
    if (!allowedIntervals.includes(interval)) {
      return {
        ok: false,
        error: 'Invalid interval value',
        allowedIntervals,
      };
    }

    const inputSymbol = symbol.toUpperCase();
    const binanceSymbol = this.mapToBinanceSymbol(inputSymbol);
    if (binanceSymbol === null) {
      return { ok: false, error: `Unsupported symbol: ${inputSymbol}`, allowedIntervals };
    }
    const binanceInterval = this.mapInterval(interval);
    const range = this.getTimeRange(interval);
    // An explicit window replaces the default range; only the bounds the
    // client sent are forwarded, and the limit stays within Binance's maximum.
    const customWindow = window.startTime !== undefined || window.endTime !== undefined;
    const startTime = customWindow ? window.startTime : range.startTime;
    const endTime = customWindow ? window.endTime : range.endTime;
    const limit = Math.min(window.limit ?? range.limit, CANDLE_CONFIG.MAX_KLINES);

    try {
      const url = new URL(`${this.baseUrl}/fapi/v1/klines`);
      url.searchParams.append('symbol', binanceSymbol);
      url.searchParams.append('interval', binanceInterval);
      if (startTime !== undefined) url.searchParams.append('startTime', String(startTime));
      if (endTime !== undefined) url.searchParams.append('endTime', String(endTime));
      url.searchParams.append('limit', String(limit));

      const response = await fetch(url.toString(), {
        signal: AbortSignal.timeout(BINANCE_REQUEST_TIMEOUT_MS),
      });

      if (!response.ok) {
        // Logged for operators; the upstream body never reaches the client.
        const errorText = await response.text().catch(() => '');
        throw new Error(`Binance API error: ${String(response.status)} - ${errorText}`);
      }

      const parsedKlines = BinanceKlinesResponseSchema.safeParse(await response.json());
      if (!parsedKlines.success) {
        throw new Error('Binance API returned an unexpected kline payload');
      }
      const klines = parsedKlines.data;
      const candles = klines.map((kline) => this.transformKlineData(kline));

      const fromTime = startTime ?? candles[0]?.time ?? Date.now();
      const toTime = endTime ?? candles.at(-1)?.time ?? Date.now();
      return {
        ok: true,
        data: {
          symbol: inputSymbol,
          interval,
          from: new Date(fromTime).toISOString(),
          to: new Date(toTime).toISOString(),
          count: candles.length,
          data: candles,
        },
      };
    } catch (error) {
      console.error('Error fetching Binance Kline data:', error);
      return {
        ok: false,
        error: 'Failed to fetch candle data',
        allowedIntervals,
      };
    }
  }

  // Get diagnostics for the API (no DB needed anymore)
  async getDiagnostics() {
    const testSymbols = BINANCE_CONFIG.SYMBOLS.map((symbol) => symbol.toUpperCase());
    const diagnostics: Array<{
      symbol: string;
      interval: string;
      status: string;
      sampleCount?: number;
      error?: string;
    }> = [];

    for (const symbol of testSymbols) {
      try {
        const result = await this.getCandles(symbol, '1m');
        if (result.ok) {
          diagnostics.push({
            symbol,
            interval: '1m',
            status: 'ok',
            sampleCount: result.data.count,
          });
        } else {
          diagnostics.push({
            symbol,
            interval: '1m',
            status: 'error',
            error: result.error,
          });
        }
      } catch (error) {
        diagnostics.push({
          symbol,
          interval: '1m',
          status: 'error',
          error: error instanceof Error ? error.message : 'Unknown error',
        });
      }
    }

    return {
      source: 'Binance Futures API (Kline/Candlestick Data)',
      apiEndpoint: `${this.baseUrl}/fapi/v1/klines`,
      supportedIntervals: allowedIntervals,
      supportedSymbols: testSymbols,
      diagnostics,
    };
  }

  // Refresh is no longer needed as we're fetching from live API
  // But we keep this method for API compatibility
  refreshAggregates(_symbol?: string, _interval?: string, _force?: boolean) {
    return Promise.resolve({
      success: true,
      message: 'Refresh not needed - data is fetched directly from Binance API',
      note: 'Binance Kline API provides real-time candle data without requiring local storage',
    });
  }
}

export const binanceKlineService = new BinanceKlineService();

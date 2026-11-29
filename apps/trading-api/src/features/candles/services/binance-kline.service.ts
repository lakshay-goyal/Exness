import { BinanceKlinesResponseSchema } from '@repo/runtime-validation/binance';
import type { BinanceKlineItem } from '@repo/shared-contracts/runtime-validation';
import type {
  Candle,
  KlineResult,
} from '@repo/shared-contracts/trading-api/features/candles/services/binance-kline.service';
import {
  BINANCE_CONFIG,
  BINANCE_SYMBOL_MAPPING,
  CANDLE_CONFIG,
  CANDLE_INTERVALS,
} from '@repo/utils/constants';

const allowedIntervals: string[] = [...CANDLE_INTERVALS];

// Binance Kline API response item
// [openTime, open, high, low, close, volume, closeTime, quoteVolume, trades, takerBuyBase, takerBuyQuote, ignore]
// Binance is an external system: its payload is parsed, not trusted.
class BinanceKlineService {
  private readonly baseUrl = BINANCE_CONFIG.FUTURES_API_BASE;

  mapToBinanceSymbol(inputSymbol: string): string {
    const upperSymbol = inputSymbol.toUpperCase();
    if (BINANCE_SYMBOL_MAPPING[upperSymbol]) {
      return BINANCE_SYMBOL_MAPPING[upperSymbol];
    }
    if (upperSymbol.includes('BTC')) return 'BTCUSDT';
    if (upperSymbol.includes('ETH')) return 'ETHUSDT';
    if (upperSymbol.includes('SOL')) return 'SOLUSDT';
    return upperSymbol;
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

  async getCandles(symbol: string, interval: string): Promise<KlineResult> {
    if (!allowedIntervals.includes(interval)) {
      return {
        ok: false,
        error: 'Invalid interval value',
        allowedIntervals,
      };
    }

    const inputSymbol = symbol.toUpperCase();
    const binanceSymbol = this.mapToBinanceSymbol(inputSymbol);
    const binanceInterval = this.mapInterval(interval);
    const { startTime, endTime, limit } = this.getTimeRange(interval);

    try {
      const url = new URL(`${this.baseUrl}/fapi/v1/klines`);
      url.searchParams.append('symbol', binanceSymbol);
      url.searchParams.append('interval', binanceInterval);
      url.searchParams.append('startTime', String(startTime));
      url.searchParams.append('endTime', String(endTime));
      url.searchParams.append('limit', String(limit));

      const response = await fetch(url.toString());

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Binance API error: ${response.status} - ${errorText}`);
      }

      const parsedKlines = BinanceKlinesResponseSchema.safeParse(await response.json());
      if (!parsedKlines.success) {
        throw new Error('Binance API returned an unexpected kline payload');
      }
      const klines = parsedKlines.data;
      const candles = klines.map((kline) => this.transformKlineData(kline));

      return {
        ok: true,
        data: {
          symbol: inputSymbol,
          interval,
          from: new Date(startTime).toISOString(),
          to: new Date(endTime).toISOString(),
          count: candles.length,
          data: candles,
        },
      };
    } catch (error) {
      console.error('Error fetching Binance Kline data:', error);
      return {
        ok: false,
        error: error instanceof Error ? error.message : 'Failed to fetch candle data',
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

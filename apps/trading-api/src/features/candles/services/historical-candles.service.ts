import type { CandleWindow } from '@repo/shared-contracts/trading-api/features/candles/services/binance-kline.service';
import { CANDLE_INTERVALS } from '@repo/utils';

import { binanceKlineService } from './binance-kline.service.js';

const allowedIntervals: readonly string[] = CANDLE_INTERVALS;

const symbolMapping: Record<string, string> = {
  BTC: 'BTCUSDT',
  ETH: 'ETHUSDT',
  SOL: 'SOLUSDT',
  BTCUSDT: 'BTCUSDT',
  ETHUSDT: 'ETHUSDT',
  SOLUSDT: 'SOLUSDT',
  BTC_USDC_PERP: 'BTCUSDT',
  ETH_USDC_PERP: 'ETHUSDT',
  SOL_USDC_PERP: 'SOLUSDT',
};

/** Coordinates historical Binance candle requests and exposes supported intervals and data-source diagnostics. */
class HistoricalCandlesService {
  logCandleDataSource() {
    // No database initialization needed - we use Binance API directly
    console.info('✅ Candle service initialized (using Binance Kline API)');
  }

  mapToBinanceSymbol(inputSymbol: string) {
    return symbolMapping[inputSymbol] || inputSymbol;
  }

  async getCandles(symbol: string, interval: string, window: CandleWindow = {}) {
    if (!allowedIntervals.includes(interval)) {
      return {
        ok: false as const,
        error: 'Invalid interval value',
        allowedIntervals,
      };
    }

    const inputSymbol = symbol.toUpperCase();
    const result = await binanceKlineService.getCandles(inputSymbol, interval, window);

    if (!result.ok) {
      return {
        ok: false as const,
        error: result.error,
        allowedIntervals: result.allowedIntervals,
      };
    }

    return {
      ok: true as const,
      data: {
        symbol: inputSymbol,
        dbSymbol: this.mapToBinanceSymbol(inputSymbol),
        interval,
        from: result.data.from,
        to: result.data.to,
        count: result.data.count,
        data: result.data.data,
      },
    };
  }

  async getDiagnostics() {
    return binanceKlineService.getDiagnostics();
  }

  async refreshAggregates(symbol?: string, interval?: string, force?: boolean) {
    return binanceKlineService.refreshAggregates(symbol, interval, force);
  }
}

export const historicalCandlesService = new HistoricalCandlesService();

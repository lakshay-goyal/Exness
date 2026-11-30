export const BINANCE_CONFIG = {
  SPOT_WS_BASE: 'wss://stream.binance.com:9443',
  FUTURES_API_BASE: 'https://fapi.binance.com',
  SYMBOLS: ['btcusdt', 'ethusdt', 'solusdt'],
  RECONNECT_BASE_MS: 1000,
  ENGINE_RECONNECT_MAX_MS: 30_000,
} as const;

export const CLIENT_MARKET_CONFIG = {
  FLUSH_MS: 150,
  HISTORY_SAMPLE_MS: 1500,
  RECONNECT_MAX_MS: 15_000,
  MAX_HISTORY_SAMPLES: 80,
  DEFAULT_SYMBOL: 'BTC_USDC_PERP',
  POLL_MS: 3000,
} as const;

export const MARKET_ASSET_MAPPING = {
  btc: 'BTC_USDC_PERP',
  eth: 'ETH_USDC_PERP',
  sol: 'SOL_USDC_PERP',
} as const;

export const CANDLE_CONFIG = {
  MAX_KLINES: 1500,
  DEFAULT_LIMIT: 500,
  DEFAULT_LOOKBACK_DAYS: 1,
  TIME_RANGES: {
    '1m': { days: 1, limit: 1440 },
    '5m': { days: 7, limit: 2016 },
    '15m': { days: 14, limit: 1344 },
    '30m': { days: 30, limit: 1440 },
    '1h': { days: 90, limit: 2160 },
    '4h': { days: 365, limit: 2190 },
    '1d': { days: 5 * 365, limit: 1825 },
  },
} as const;

export const BINANCE_SYMBOL_MAPPING: Readonly<Record<string, string>> = {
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

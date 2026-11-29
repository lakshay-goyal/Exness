/** Defaults shared by server configuration and public client configuration. */
export const ENV_DEFAULTS = {
  PORT: 8000,
  ENGINE_PORT: 8080,
  ENGINE_URL: 'http://localhost:8080',
  FRONTEND_URL: 'http://localhost:3001',
  BACKEND_URL: 'http://localhost:8000',
  NODE_ENV: 'development',
} as const;

export const WORKER_CONFIG = {
  PORT: 8080,
  ENGINE_INSTANCE: 'singleton',
  ENGINE_ORIGIN: 'http://engine',
  ENGINE_PORT: 8080,
  ENGINE_SLEEP_AFTER: '1h',
} as const;

export const ENGINE_RESTORE_CONFIG = { MAX_ATTEMPTS: 10, RETRY_DELAY_MS: 3000 } as const;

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

export const AUTH_CONFIG = {
  APP_NAME: 'Exness',
  MOBILE_SCHEME: 'mobile',
  STORAGE_PREFIX: 'exness',
  COOKIE_PREFIX: 'better-auth',
  MOBILE_ORIGINS: ['mobile://', 'mobile://*'],
  DEVELOPMENT_ORIGINS: ['exp://', 'exp://**', 'exp://192.168.*.*:*/**'],
  ACCESS_TOKEN_REFRESH_WINDOW_MS: 60_000,
  ACCESS_TOKEN_FALLBACK_TTL_MS: 7 * 24 * 60 * 60 * 1000,
} as const;

export const STORAGE_KEYS = {
  WEB_TOKEN: 'token',
  ACCESS_TOKEN: 'exness_access_token',
  REFRESH_TOKEN: 'exness_refresh_token',
  ACCESS_TOKEN_EXPIRES_AT: 'exness_access_token_expires_at',
  MOBILE_USER: 'exness_mobile_user',
  AUTH_COOKIE: 'exness_cookie',
  BIOMETRIC_ENABLED: 'exness_biometric_enabled',
} as const;

export const EMAIL_CONFIG = {
  SERVICE: 'gmail',
  SENDER_NAME: 'Exness Contest',
  VERIFICATION_SUBJECT: 'Exness Contest Verification Link',
} as const;

export const AUTH_MODELS = ['authUser', 'authSession', 'authAccount', 'authVerification'] as const;

export const ACCESS_TOKEN_ERRORS = {
  wrong_type: 'Invalid token type.',
  bad_payload: 'Invalid token payload.',
  invalid: 'Invalid or expired token.',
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

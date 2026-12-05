// ============================================
// Engine Constants
// ============================================
export const ENGINE_CONFIG = {
  /** Backend -> engine RPC timeout (covers a container cold start). */
  RPC_TIMEOUT_MS: 10000,
  RPC_PATH: '/rpc',
  HEALTH_PATH: '/health',
  /** Orders are refused when the latest market quote is older than this. */
  MAX_PRICE_AGE_MS: 10000,
  /** Closed orders kept in engine memory (newest first); full history lives in Convex. */
  MAX_IN_MEMORY_CLOSED_ORDERS: 1000,
  /** The Binance feed is reconnected when no message arrived for this long. */
  MARKET_FEED_SILENCE_MS: 30000,
} as const;

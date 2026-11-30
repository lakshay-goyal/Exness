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
} as const;

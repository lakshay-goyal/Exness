// ============================================
// Redis Stream Keys (Upstash in production)
// ============================================
// Backend -> Engine request/reply goes over HTTP (Worker -> Durable Object ->
// engine container), so the only stream left is the engine's persistence
// event log consumed by DBstorage.
export const REDIS_STREAMS = {
  DB_STORAGE: 'stream:dbStorage',
} as const;

// ============================================
// DB Storage Consumer Constants
// ============================================
export const DB_STORAGE_CONFIG = {
  CONSUMER_GROUP: 'dbstorage',
  /**
   * Stable consumer name: exactly one DBstorage runs (inside the single engine
   * container), and a per-host name would strand un-acked entries in a dead
   * consumer's pending list after every container restart.
   */
  CONSUMER_NAME: 'dbstorage-main',
  /** Long block keeps idle Upstash usage to ~2 commands/minute. */
  BLOCK_MS: 30000,
  BATCH_SIZE: 50,
  ERROR_RETRY_DELAY_MS: 5000,
  /** Approximate cap on stream length (XADD MAXLEN ~). */
  STREAM_MAX_LEN: 10000,
} as const;

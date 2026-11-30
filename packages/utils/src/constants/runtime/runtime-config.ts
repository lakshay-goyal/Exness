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

import { ENV_DEFAULTS } from '../constants/configuration';

// Pass literal process.env.NEXT_PUBLIC_* / EXPO_PUBLIC_* references from the
// app so the framework compiler can inline them, including installed packages.
// Only public values belong here; this module never imports the server schema.
export const createWebConfig = (backendUrl: string | undefined) => ({
  // Empty string intentionally selects same-origin requests in production.
  BACKEND_URL: backendUrl ?? ENV_DEFAULTS.BACKEND_URL,
});

export const createMobileConfig = (
  backendUrl: unknown,
  authLogs: unknown,
  isDevelopment: boolean,
) => ({
  BACKEND_URL: typeof backendUrl === 'string' && backendUrl ? backendUrl : ENV_DEFAULTS.BACKEND_URL,
  AUTH_LOGS_ENABLED: authLogs === 'true' || isDevelopment,
});

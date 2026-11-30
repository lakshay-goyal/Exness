import type {
  AuthLogDetails,
  AuthLogLevel,
} from '@repo/shared-contracts/mobile-trading-client/features/auth/services/auth-logger';

import { mobileConfig } from '../../../shared/config/env';

const isAuthLoggingEnabled = mobileConfig.AUTH_LOGS_ENABLED;

function cleanDetails(details?: AuthLogDetails) {
  if (!details) {
    return undefined;
  }

  return Object.fromEntries(Object.entries(details).filter(([, value]) => value !== undefined));
}

export function logAuthEvent(
  event: string,
  details?: AuthLogDetails,
  level: AuthLogLevel = 'info',
) {
  if (!isAuthLoggingEnabled) {
    return;
  }

  const payload = cleanDetails(details);
  const message = `[mobile-auth] ${event}`;

  if (level === 'error') {
    console.error(message, payload ?? '');
    return;
  }

  if (level === 'warn') {
    console.warn(message, payload ?? '');
    return;
  }

  console.info(message, payload ?? '');
}

export function getAuthErrorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}

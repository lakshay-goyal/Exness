import { createMobileConfig } from '@repo/utils/env/public';

export const mobileConfig = createMobileConfig(
  process.env.EXPO_PUBLIC_BACKEND_URL,
  process.env.EXPO_PUBLIC_AUTH_LOGS,
  typeof __DEV__ !== 'undefined' && __DEV__,
);

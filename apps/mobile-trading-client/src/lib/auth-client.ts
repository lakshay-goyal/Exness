import { expoClient } from '@better-auth/expo/client';
import { AUTH_CONFIG } from '@repo/utils/constants';
import { createAuthClient } from 'better-auth/react';

import { authStorage } from './auth-storage';
import { mobileConfig } from './env';

export const BACKEND_URL = mobileConfig.BACKEND_URL;

export const authClient = createAuthClient({
  baseURL: BACKEND_URL,
  plugins: [
    expoClient({
      scheme: AUTH_CONFIG.MOBILE_SCHEME,
      storagePrefix: AUTH_CONFIG.STORAGE_PREFIX,
      storage: authStorage,
    }),
  ],
});

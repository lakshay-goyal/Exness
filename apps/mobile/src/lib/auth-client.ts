import { expoClient } from '@better-auth/expo/client';
import { createAuthClient } from 'better-auth/react';

import { authStorage } from './auth-storage';

const backendUrl: unknown = process.env.EXPO_PUBLIC_BACKEND_URL;
export const BACKEND_URL =
  typeof backendUrl === 'string' && backendUrl ? backendUrl : 'http://localhost:8000';

export const authClient = createAuthClient({
  baseURL: BACKEND_URL,
  plugins: [
    expoClient({
      scheme: 'mobile',
      storagePrefix: 'exness',
      storage: authStorage,
    }),
  ],
});

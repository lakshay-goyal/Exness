import { createWebConfig } from '@repo/utils/env/public';

export const backendRequestHeaders = {
  'ngrok-skip-browser-warning': 'true',
};

// Empty string = same origin (Cloudflare: the Worker serves both the site and
// /api/*). Unset = local Bun backend.
export const getBackendUrl = () => createWebConfig(process.env.NEXT_PUBLIC_BACKEND_URL).BACKEND_URL;

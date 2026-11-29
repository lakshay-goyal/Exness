import '@repo/config/load-env';

import { config } from '@repo/config';

import { BackendApplication } from './app/backend-application.js';

// Bun / Docker Compose entrypoint. Cloudflare uses src/worker.ts instead.
const engineFetch = (path: string, init: RequestInit): Promise<Response> =>
  fetch(`${config.ENGINE_URL}${path}`, init);

new BackendApplication(engineFetch).configure().start();

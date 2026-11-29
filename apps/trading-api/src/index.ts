import '@repo/platform-config/load-environment';

import { config } from '@repo/platform-config';

import { TradingApiApplication } from './app/trading-api-application.js';

// Bun / Docker Compose entrypoint. Cloudflare uses src/worker.ts instead.
const engineFetch = (path: string, init: RequestInit): Promise<Response> =>
  fetch(`${config.ENGINE_URL}${path}`, init);

new TradingApiApplication(engineFetch).configure().start();

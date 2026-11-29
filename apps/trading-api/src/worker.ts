import { getContainer } from '@cloudflare/containers';
import { ENGINE_CONFIG, WORKER_CONFIG } from '@repo/utils';
import { httpServerHandler } from 'cloudflare:node';
import { env } from 'cloudflare:workers';

import { TradingApiApplication } from './app/trading-api-application.js';

export { EngineContainer } from './engine-container.js';

// Cloudflare Worker entrypoint. Static web assets are served by the platform
// (wrangler.jsonc `assets`); only /api/* reaches this code, where the Express
// app runs unchanged through workerd's node:http compatibility.

const PORT = WORKER_CONFIG.PORT;
const ENGINE_INSTANCE = WORKER_CONFIG.ENGINE_INSTANCE;

const engine = () => getContainer(env.ENGINE, ENGINE_INSTANCE);

const engineFetch = (path: string, init: RequestInit): Promise<Response> =>
  engine().fetch(new Request(`${WORKER_CONFIG.ENGINE_ORIGIN}${path}`, init));

new TradingApiApplication(engineFetch).configure().start(PORT);

const api = httpServerHandler({ port: PORT });

export default {
  fetch: api.fetch,

  // Every minute: health-check the engine container, starting it if needed.
  scheduled(_controller, _env, ctx) {
    ctx.waitUntil(
      (async () => {
        try {
          const res = await engineFetch(ENGINE_CONFIG.HEALTH_PATH, { method: 'GET' });
          if (!res.ok) {
            console.error(`Engine health check returned HTTP ${res.status}`);
          }
        } catch (error) {
          console.error('Engine health check failed:', error);
        }
      })(),
    );
  },
} satisfies ExportedHandler<Env>;

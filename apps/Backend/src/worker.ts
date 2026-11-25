import { httpServerHandler } from 'cloudflare:node';
import { env } from 'cloudflare:workers';
import { getContainer } from '@cloudflare/containers';
import { ENGINE_CONFIG } from '@repo/config';
import { BackendApplication } from './app/backend-application.js';

export { EngineContainer } from './engine-container.js';

// Cloudflare Worker entrypoint. Static web assets are served by the platform
// (wrangler.jsonc `assets`); only /api/* reaches this code, where the Express
// app runs unchanged through workerd's node:http compatibility.

const PORT = 8080;
const ENGINE_INSTANCE = 'singleton';

const engine = () => getContainer(env.ENGINE, ENGINE_INSTANCE);

const engineFetch = (path: string, init: RequestInit): Promise<Response> =>
  engine().fetch(new Request(`http://engine${path}`, init));

new BackendApplication(engineFetch).configure().start(PORT);

const api = httpServerHandler({ port: PORT });

export default {
  fetch: api.fetch,

  // Every minute: health-check the engine container, starting it if needed.
  async scheduled(_controller, _env, ctx) {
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

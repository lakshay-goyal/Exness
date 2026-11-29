import { ENGINE_CONFIG } from '@repo/config';
import { streamFunctions } from '@repo/types';
import type { EngineHealth } from '@repo/types/engine/rpc/engine-server';
import { parseEngineCommand } from '@repo/validation/engine-command';

import { tradeFunction } from '../features/dispatcher/trade-dispatcher.js';
import { openOrders } from '../features/state/orders.js';
import { prices } from '../features/state/prices.js';
import { users } from '../features/state/users.js';

// Backend -> engine request/reply. In Cloudflare the only caller is the
// EngineContainer Durable Object (the container has no public address); in
// Docker Compose it is the backend container on the internal network.

const hasKnownFunction = (body: unknown): boolean =>
  typeof body === 'object' &&
  body !== null &&
  streamFunctions.includes(
    (body as { function?: unknown }).function as (typeof streamFunctions)[number],
  );

export const startEngineServer = (
  port: number,
  health: EngineHealth,
): ReturnType<typeof Bun.serve> =>
  Bun.serve({
    port,
    hostname: '0.0.0.0',
    fetch: async (request) => {
      const { pathname } = new URL(request.url);

      if (
        request.method === 'GET' &&
        (pathname === ENGINE_CONFIG.HEALTH_PATH || pathname === '/' || pathname === '/ping')
      ) {
        return Response.json({
          status: 'ok',
          users: users.length,
          openOrders: openOrders.length,
          pricedAssets: prices.length,
          marketDataConnected: health.marketDataConnected(),
        });
      }

      if (request.method === 'POST' && pathname === ENGINE_CONFIG.RPC_PATH) {
        let body: unknown;
        try {
          body = await request.json();
        } catch {
          return Response.json({ error: 'Invalid JSON body' }, { status: 400 });
        }
        if (!hasKnownFunction(body)) {
          return Response.json({ error: 'Unknown engine function' }, { status: 400 });
        }
        const parsed = parseEngineCommand(body);
        if (!parsed.ok) {
          return Response.json({ error: parsed.error }, { status: 400 });
        }
        try {
          return Response.json(await tradeFunction(parsed.command));
        } catch (error) {
          console.error('Engine RPC failed:', error);
          return Response.json({ error: 'Engine error' }, { status: 500 });
        }
      }

      return Response.json({ error: 'Not found' }, { status: 404 });
    },
  });

export type { EngineHealth } from '@repo/types/engine/rpc/engine-server';

import { ENGINE_CONFIG } from '@repo/platform-config';
import { parseEngineCommand } from '@repo/runtime-validation/engine-command';
import { ENGINE_COMMAND_NAMES } from '@repo/shared-contracts';
import type { EngineHealth } from '@repo/shared-contracts/order-execution-engine/rpc/engine-command-http-server';

import { dispatchEngineCommand } from '../features/command-dispatch/engine-command-dispatcher.js';
import { prices } from '../features/engine-state/live-execution-prices.js';
import { openOrders } from '../features/engine-state/open-and-closed-orders.js';
import { users } from '../features/engine-state/trading-users.js';

// Backend -> engine request/reply. In Cloudflare the only caller is the
// EngineContainer Durable Object (the container has no public address); in
// Docker Compose it is the backend container on the internal network.

const hasKnownFunction = (body: unknown): boolean =>
  typeof body === 'object' &&
  body !== null &&
  ENGINE_COMMAND_NAMES.includes(
    (body as { function?: unknown }).function as (typeof ENGINE_COMMAND_NAMES)[number],
  );

/** Starts the health and RPC HTTP endpoints. Only known, schema-validated commands reach the dispatcher. */
export const startEngineCommandHttpServer = (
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
          return Response.json(await dispatchEngineCommand(parsed.command));
        } catch (error) {
          console.error('Engine RPC failed:', error);
          return Response.json({ error: 'Engine error' }, { status: 500 });
        }
      }

      return Response.json({ error: 'Not found' }, { status: 404 });
    },
  });

export type { EngineHealth } from '@repo/shared-contracts/order-execution-engine/rpc/engine-command-http-server';

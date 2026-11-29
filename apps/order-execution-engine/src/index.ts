import '@repo/platform-config/load-environment';

import { config } from '@repo/platform-config';

import { restoreEngineStateFromDatabase } from './features/engine-state/restore-engine-state.js';
import { BinanceMarketDataService } from './features/market-data/binance-market-data.service.js';
import { disconnectPersistenceEventPublisher } from './infrastructure/trade-persistence-event-publisher.js';
import { startEngineCommandHttpServer } from './rpc/engine-command-http-server.js';

// State first: the RPC port only opens once open positions are back in
// memory, and the Container DO waits on that port before routing requests.
await restoreEngineStateFromDatabase();

const marketData = new BinanceMarketDataService();
marketData.start();

const server = startEngineCommandHttpServer(config.ENGINE_PORT, {
  marketDataConnected: () => marketData.connected,
});
console.info(`Engine RPC listening on :${config.ENGINE_PORT}`);

// Cloudflare sends SIGTERM before stopping/replacing a container instance.
// State is already durable in Convex; just stop cleanly.
const shutdown = (signal: string): void => {
  console.info(`Engine received ${signal}, shutting down`);
  marketData.stop();
  void server.stop();
  disconnectPersistenceEventPublisher()
    .catch((error: unknown) => {
      console.error('Error closing persistence stream:', error);
    })
    .finally(() => process.exit(0));
};

process.on('SIGTERM', () => {
  shutdown('SIGTERM');
});
process.on('SIGINT', () => {
  shutdown('SIGINT');
});

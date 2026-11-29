import '@repo/platform-config/load-environment';

import { TradePersistenceStreamConsumer } from './trade-persistence-stream-consumer.js';

const worker = new TradePersistenceStreamConsumer();

const shutdown = (signal: string): void => {
  console.info(`DBstorage received ${signal}, shutting down`);
  worker
    .stop()
    .catch((error: unknown) => {
      console.error('Error stopping DBstorage:', error);
    })
    .finally(() => process.exit(0));
};

process.on('SIGTERM', () => {
  shutdown('SIGTERM');
});
process.on('SIGINT', () => {
  shutdown('SIGINT');
});

await worker.start();

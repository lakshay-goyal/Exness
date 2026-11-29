import { Container } from '@cloudflare/containers';
import { WORKER_CONFIG } from '@repo/utils/constants';

// The engine + DBstorage container (apps/docker/trading-services.Dockerfile). Exactly one
// instance (getContainer(env.ENGINE) -> name "singleton") because matching
// state is in memory. It is meant to run 24/7:
//   - onActivityExpired never stops it (default would SIGTERM after sleepAfter)
//   - the Worker cron pings /health every minute, which also (re)starts it after
//     deploys, host maintenance or a crash.
export class EngineContainer extends Container<Env> {
  override defaultPort = WORKER_CONFIG.ENGINE_PORT;
  override sleepAfter = WORKER_CONFIG.ENGINE_SLEEP_AFTER;
  override enableInternet = true; // Binance WebSocket, Convex, Upstash

  constructor(ctx: ConstructorParameters<typeof Container<Env>>[0], env: Env) {
    super(ctx, env);
    this.envVars = {
      NODE_ENV: 'production',
      ENGINE_PORT: String(WORKER_CONFIG.ENGINE_PORT),
      CONVEX_URL: env.CONVEX_URL,
      CONVEX_SERVER_SECRET: env.CONVEX_SERVER_SECRET,
      REDIS_URL: env.REDIS_URL,
    };
  }

  override onStart(): void {
    console.info('Engine container started');
  }

  override onStop(): void {
    console.warn('Engine container stopped; the next cron tick restarts it');
  }

  override onError(error: unknown): void {
    console.error('Engine container error:', error);
    throw error;
  }

  // Always-on: the base implementation stops the container here. Doing
  // nothing keeps it running — the base class renews the activity timer after
  // this hook returns.
  override async onActivityExpired(): Promise<void> {
    console.info('Engine idle past sleepAfter; keeping it running (always-on)');
    await Promise.resolve();
  }
}

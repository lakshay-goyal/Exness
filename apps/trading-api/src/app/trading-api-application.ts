import { globalErrorHandler, notFoundHandler } from '@repo/runtime-validation/error-handler';
import { API_ROUTES, MESSAGES } from '@repo/utils';
import { config } from '@repo/utils/env';
import { toNodeHandler } from 'better-auth/node';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import express, { type Express } from 'express';
import helmet from 'helmet';

import assetRouter from '../features/assets/assets.routes.js';
import authRouter from '../features/auth/auth.routes.js';
import { auth } from '../features/auth/services/better-auth.js';
import balanceRouter from '../features/balance/balance.routes.js';
import candleRouter from '../features/candles/candles.routes.js';
import { historicalCandlesService } from '../features/candles/services/historical-candles.service.js';
import tradeRouter from '../features/trading/trade.routes.js';
import ResponseWriter from '../http/api-response-writer.js';
import {
  type EngineFetch,
  TradingEngineRpcClient,
} from '../infrastructure/engine/trading-engine-rpc-client.js';
import { createCorsOriginPolicy } from './cors-origin-policy.js';

/** Builds the Express trading API with authentication, request validation, feature routes, error responses, and the engine client. */
export class TradingApiApplication {
  readonly app: Express;

  // engineFetch is injected per runtime: a Durable Object stub on Cloudflare
  // (src/worker.ts), plain fetch to ENGINE_URL under Bun (src/index.ts).
  constructor(private readonly engineFetch: EngineFetch) {
    this.app = express();
  }

  configure() {
    this.configureSecurity();
    this.configureAuthAdapter();
    this.configureBodyParsing();
    this.app.locals.engineClient = new TradingEngineRpcClient(this.engineFetch);
    historicalCandlesService.logCandleDataSource();
    this.configureRoutes();
    this.configureErrorHandling();
    return this;
  }

  start(port = config.PORT) {
    this.app.listen(port, () => {});
  }

  private configureSecurity() {
    this.app.use(helmet());
    const isAllowedOrigin = createCorsOriginPolicy({
      frontendUrl: config.FRONTEND_URL,
      backendUrl: config.BACKEND_URL,
      nodeEnv: config.NODE_ENV,
    });
    this.app.use(
      cors({
        origin: (origin, callback) => {
          callback(null, isAllowedOrigin(origin));
        },
        credentials: true,
      }),
    );

    this.app.use(
      helmet.contentSecurityPolicy({
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'", "'unsafe-inline'", config.BACKEND_URL],
          connectSrc: ["'self'", config.BACKEND_URL],
        },
      }),
    );
  }

  private configureAuthAdapter() {
    this.app.all(`${API_ROUTES.AUTH_BASE}/*splat`, toNodeHandler(auth));
  }

  private configureBodyParsing() {
    // Every JSON body this API accepts is a few hundred bytes.
    this.app.use(express.json({ limit: '100kb' }));
    this.app.use(express.urlencoded({ extended: true, limit: '100kb' }));
    this.app.use(cookieParser());
  }

  private configureRoutes() {
    this.app.use(API_ROUTES.AUTH, authRouter);
    this.app.use(API_ROUTES.BALANCE, balanceRouter);
    this.app.use(API_ROUTES.ASSETS, assetRouter);
    this.app.use(API_ROUTES.CANDLES, candleRouter);
    this.app.use(API_ROUTES.TRADE, tradeRouter);

    // On Cloudflare `/` is the static web app, so health also lives under /api.
    this.app.get(['/', '/api/health'], (_req, res) => {
      ResponseWriter.success(res, MESSAGES.SERVER_RUNNING);
    });
  }

  /**
   * Configure global error handling
   * Must be called after all routes are configured
   */
  private configureErrorHandling() {
    // Handle 404 for undefined routes
    this.app.use(notFoundHandler);

    // Global error handler - must be last
    this.app.use(globalErrorHandler);
  }
}

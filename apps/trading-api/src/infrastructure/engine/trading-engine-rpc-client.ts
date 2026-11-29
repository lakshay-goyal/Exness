import { ENGINE_CONFIG } from '@repo/platform-config';
import { EngineResponseSchema } from '@repo/runtime-validation/engine-response';
import type { EngineResponse } from '@repo/shared-contracts';
import {
  EngineResponseError,
  EngineTimeoutError,
} from '@repo/shared-contracts/errors/engine-errors';
import type {
  EngineFetch,
  RequestWithApp,
} from '@repo/shared-contracts/trading-api/infrastructure/engine/trading-engine-rpc-client';
export {
  EngineResponseError,
  EngineTimeoutError,
} from '@repo/shared-contracts/errors/engine-errors';

/** Sends correlated RPC commands through the supplied engine transport, enforcing the configured timeout and parsing responses. */
export class TradingEngineRpcClient {
  constructor(private readonly engineFetch: EngineFetch) {}

  async request(
    command: Record<string, unknown>,
    timeoutMs: number = ENGINE_CONFIG.RPC_TIMEOUT_MS,
  ): Promise<{ requestId: string; response: EngineResponse }> {
    const requestId = crypto.randomUUID();
    let response: Response;
    try {
      response = await this.engineFetch(ENGINE_CONFIG.RPC_PATH, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...command, requestId, correlationId: requestId }),
        signal: AbortSignal.timeout(timeoutMs),
      });
    } catch (error) {
      if (
        error instanceof Error &&
        (error.name === 'TimeoutError' || error.name === 'AbortError')
      ) {
        throw new EngineTimeoutError(timeoutMs);
      }
      throw error;
    }

    if (!response.ok) {
      throw new Error(`Engine responded with HTTP ${response.status}`);
    }
    let body: unknown;
    try {
      body = await response.json();
    } catch {
      throw new EngineResponseError();
    }
    const parsed = EngineResponseSchema.safeParse(body);
    if (!parsed.success) {
      throw new EngineResponseError();
    }
    return { requestId, response: parsed.data };
  }
}

/** Retrieves the engine RPC client installed in the Express application for the current request. */
export const getTradingEngineRpcClient = (req: RequestWithApp): TradingEngineRpcClient => {
  const client = req.app.locals.engineClient;
  if (!(client instanceof TradingEngineRpcClient)) {
    throw new Error('engineClient is not initialized on app.locals');
  }
  return client;
};

export type { EngineFetch } from '@repo/shared-contracts/trading-api/infrastructure/engine/trading-engine-rpc-client';

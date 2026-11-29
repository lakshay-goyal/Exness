import { ENGINE_CONFIG } from '@repo/config';
import type { EngineResponse } from '@repo/types';
import type {
  EngineFetch,
  RequestWithApp,
} from '@repo/types/backend/infrastructure/engine/engine-client';
import { EngineResponseError, EngineTimeoutError } from '@repo/types/errors/engine-errors';
import { EngineResponseSchema } from '@repo/validation/engine-response';
export { EngineResponseError, EngineTimeoutError } from '@repo/types/errors/engine-errors';

export class EngineClient {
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

export const getEngineClient = (req: RequestWithApp): EngineClient => {
  const client = req.app.locals.engineClient;
  if (!(client instanceof EngineClient)) {
    throw new Error('engineClient is not initialized on app.locals');
  }
  return client;
};

export type { EngineFetch } from '@repo/types/backend/infrastructure/engine/engine-client';

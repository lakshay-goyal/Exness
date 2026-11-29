import { z } from 'zod';
import { ENGINE_CONFIG } from '@repo/config';
import type { EngineResponse } from '@repo/types';

// The engine is another process: its reply is parsed, not cast.
export const EngineResponseSchema = z.looseObject({
  function: z.string().min(1),
  message: z.unknown().optional(),
  requestId: z.string().optional(),
  correlationId: z.string().optional(),
}) satisfies z.ZodType<EngineResponse>;

export class EngineResponseError extends Error {
  constructor() {
    super('Engine returned a malformed response');
    this.name = 'EngineResponseError';
  }
}

// How the backend reaches the engine's HTTP RPC port:
//   Cloudflare Worker -> EngineContainer Durable Object -> container :8080
//   Bun / Docker Compose -> plain fetch to ENGINE_URL
export type EngineFetch = (path: string, init: RequestInit) => Promise<Response>;

export class EngineTimeoutError extends Error {
  constructor(timeoutMs: number) {
    super(`Engine request timed out after ${timeoutMs}ms`);
    this.name = 'EngineTimeoutError';
  }
}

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

interface RequestWithApp {
  app: { locals: Record<string, unknown> };
}

export const getEngineClient = (req: RequestWithApp): EngineClient => {
  const client = req.app.locals.engineClient;
  if (!(client instanceof EngineClient)) {
    throw new Error('engineClient is not initialized on app.locals');
  }
  return client;
};

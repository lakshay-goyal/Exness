import type { EngineResponse } from '@repo/shared-contracts';
import { z } from 'zod';

// The engine is another process: its reply is parsed, not cast.
export const EngineResponseSchema = z.looseObject({
  function: z.string().min(1),
  message: z.unknown().optional(),
  requestId: z.string().optional(),
  correlationId: z.string().optional(),
}) satisfies z.ZodType<EngineResponse>;

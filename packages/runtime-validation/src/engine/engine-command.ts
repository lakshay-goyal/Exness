import { closeReasons, type EngineCommand } from '@repo/shared-contracts';
import type { EngineCommandParseResult } from '@repo/shared-contracts/runtime-validation/engine/engine-command';
import { VALIDATION } from '@repo/utils/constants';
import { z } from 'zod';

// Structural check of every POST /rpc body before it reaches a handler.
// Business rules (supported symbol, bid <= ask, TP/SL direction, margin) stay in
// the handlers and @repo/trading-domain.

const MAX_ID_LENGTH = VALIDATION.MAX_ID_LENGTH;

const id = z.string().trim().min(1).max(MAX_ID_LENGTH);
// Numeric fields keep the historical number | numeric-string encoding.
const numeric = z.union([z.number(), z.string().trim().min(1).max(32)]);

const correlation = {
  requestId: z.string().max(MAX_ID_LENGTH).optional(),
  correlationId: z.string().max(MAX_ID_LENGTH).optional(),
};

const CreateUserCommandSchema = z.object({
  ...correlation,
  function: z.literal('createUser'),
  userId: id,
  userEmail: z.string().trim().min(3).max(254).includes('@'),
});

const CreateOrderCommandSchema = z.object({
  ...correlation,
  function: z.literal('createOrder'),
  userId: id,
  symbol: z.string().trim().min(1).max(30),
  type: z.string().trim().min(1).max(10),
  quantity: numeric,
  leverage: numeric,
  bid: numeric,
  ask: numeric,
  slippage: numeric.optional(),
  takeProfit: numeric.optional(),
  stopLoss: numeric.optional(),
});

const CloseOrderCommandSchema = z.object({
  ...correlation,
  function: z.literal('createCloseOrder'),
  orderId: id,
  userId: id,
  closeReason: z.enum(closeReasons).optional(),
});

const GetUserOrdersCommandSchema = z.object({
  ...correlation,
  function: z.enum(['getOpenOrder', 'getCloseOrders']),
  userId: id,
});

const EngineCommandSchema = z.union([
  CreateUserCommandSchema,
  CreateOrderCommandSchema,
  CloseOrderCommandSchema,
  GetUserOrdersCommandSchema,
]) satisfies z.ZodType<EngineCommand>;

export const parseEngineCommand = (body: unknown): EngineCommandParseResult => {
  const parsed = EngineCommandSchema.safeParse(body);
  if (parsed.success) {
    return { ok: true, command: parsed.data };
  }
  const [issue] = parsed.error.issues;
  const path = issue?.path.map(String).join('.') || 'body';
  return { ok: false, error: `Invalid engine command: ${path}: ${issue?.message ?? 'invalid'}` };
};

export type { EngineCommandParseResult } from '@repo/shared-contracts/runtime-validation/engine/engine-command';

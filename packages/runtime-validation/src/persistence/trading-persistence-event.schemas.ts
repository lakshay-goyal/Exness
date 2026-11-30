import { closeReasons, type TradingPersistenceEvent } from '@repo/shared-contracts';
import { z } from 'zod';

// Shape of a persistence event read from the Redis stream. Anything that fails
// here would also fail the Convex validator and be retried forever, so it is
// rejected up front and acknowledged as skipped.

const nullableNumber = z.number().nullable();

const ClosedOrderEventSchema = z.object({
  orderId: z.string().min(1),
  userId: z.string().min(1),
  symbol: z.string().min(1),
  type: z.string().min(1),
  quantity: z.number(),
  leverage: z.number(),
  openPrice: z.number(),
  closePrice: z.number(),
  openTime: z.number(),
  closeTime: z.number(),
  profitLoss: z.number(),
  takeProfit: nullableNumber,
  stopLoss: nullableNumber,
  stippage: nullableNumber,
  closeReason: z.enum(closeReasons),
});

export const TradingPersistenceEventSchema = z.discriminatedUnion('function', [
  z.object({ function: z.literal('createCloseOrder'), message: ClosedOrderEventSchema }),
  z.object({
    function: z.literal('createUser'),
    message: z.object({ userId: z.string().min(1), userEmail: z.string().min(1) }),
  }),
]) satisfies z.ZodType<TradingPersistenceEvent>;

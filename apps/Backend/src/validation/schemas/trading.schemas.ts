import { z } from 'zod';
import { ERROR_MESSAGES, VALIDATION } from '@repo/config';
import {
  IdSchema,
  SymbolSchema,
  OrderSideSchema,
  PositiveNumberSchema,
  PositiveIntegerSchema,
  PriceSchema,
  NonNegativeNumberSchema,
  QueryIntegerSchema,
} from './common.schemas.js';

/**
 * Trading-related validation schemas
 * These schemas validate request payloads for trading endpoints
 */

/**
 * Schema for POST /trade/create
 * Validates order creation request body
 * All fields are strictly typed and bounded for trading safety
 */
export const CreateOrderSchema = z
  .object({
    symbol: SymbolSchema,
    type: OrderSideSchema,
    quantity: PositiveNumberSchema.max(
      VALIDATION.MAX_ORDER_QUANTITY,
      ERROR_MESSAGES.QUANTITY_TOO_HIGH,
    ),
    leverage: PositiveIntegerSchema.max(
      VALIDATION.MAX_LEVERAGE,
      `Leverage must not exceed ${VALIDATION.MAX_LEVERAGE}`,
    ),
    bid: PriceSchema,
    ask: PriceSchema,
    slippage: NonNegativeNumberSchema.max(
      VALIDATION.MAX_SLIPPAGE_PERCENT,
      `Slippage must not exceed ${VALIDATION.MAX_SLIPPAGE_PERCENT}%`,
    ).optional(),
    takeProfit: PriceSchema.optional(),
    stopLoss: PriceSchema.optional(),
  })
  .refine((order) => order.ask >= order.bid, {
    message: 'Ask price must be greater than or equal to bid price',
    path: ['ask'],
  });

/**
 * Schema for POST /trade/close
 * Validates order closing request body
 */
export const CloseOrderSchema = z.object({
  orderId: IdSchema,
});

/**
 * Schema for GET /trade/open and GET /trade/close
 * Query parameters for fetching orders (if pagination is needed in future)
 */
export const GetOrdersQuerySchema = z.object({
  limit: QueryIntegerSchema.pipe(z.number().min(1).max(100)).optional(),
  offset: QueryIntegerSchema.optional(),
});

// Type exports for use in controllers and services
export type CreateOrderInput = z.infer<typeof CreateOrderSchema>;
export type CloseOrderInput = z.infer<typeof CloseOrderSchema>;
export type GetOrdersQueryInput = z.infer<typeof GetOrdersQuerySchema>;

import {
  CANDLE_INTERVALS,
  DEFAULTS,
  ERROR_MESSAGES,
  ORDER_SIDES,
  VALIDATION,
} from '@repo/shared-contracts/constants';
import { z } from 'zod';

/**
 * Common validation schemas used across multiple endpoints
 * These provide consistent validation for frequently used data types
 */

/**
 * Email validation schema with proper format checking
 */
export const EmailSchema = z
  .string()
  .trim()
  .min(1, 'Email is required')
  .max(254, 'Email must not exceed 254 characters')
  .pipe(z.email(ERROR_MESSAGES.INVALID_EMAIL));

/**
 * UUID validation schema
 */
export const UUIDSchema = z.uuid(ERROR_MESSAGES.INVALID_ID_FORMAT);

/**
 * Opaque identifier (order id, user id) coming from a client
 */
export const IdSchema = z
  .string()
  .trim()
  .min(1, ERROR_MESSAGES.INVALID_ID_FORMAT)
  .max(VALIDATION.MAX_ID_LENGTH, ERROR_MESSAGES.INVALID_ID_FORMAT);

/**
 * Token validation schema
 */
export const TokenSchema = z
  .string()
  .min(1, ERROR_MESSAGES.TOKEN_EMPTY)
  .max(VALIDATION.MAX_TOKEN_LENGTH, ERROR_MESSAGES.TOKEN_TOO_LONG);

/**
 * PIN validation schema (4-6 digits)
 */
export const PINSchema = z
  .string()
  .regex(
    new RegExp(`^\\d{${VALIDATION.PIN_MIN_LENGTH},${VALIDATION.PIN_MAX_LENGTH}}$`),
    ERROR_MESSAGES.PIN_LENGTH,
  );

/**
 * Positive number validation schema
 */
export const PositiveNumberSchema = z.number().positive(ERROR_MESSAGES.POSITIVE_NUMBER);

/**
 * Positive integer validation schema
 */
export const PositiveIntegerSchema = z
  .number()
  .int(ERROR_MESSAGES.POSITIVE_INTEGER)
  .positive(ERROR_MESSAGES.POSITIVE_NUMBER);

/**
 * Non-negative number validation schema (zero or positive)
 */
export const NonNegativeNumberSchema = z
  .number()
  .min(VALIDATION.MIN_ORDER_AMOUNT, ERROR_MESSAGES.NON_NEGATIVE_NUMBER);

/**
 * Market price (bid, ask, take profit, stop loss)
 */
export const PriceSchema = PositiveNumberSchema.max(
  VALIDATION.MAX_PRICE,
  ERROR_MESSAGES.PRICE_TOO_HIGH,
);

/**
 * Symbol/trading pair validation schema
 */
export const SymbolSchema = z
  .string()
  .min(1, 'Symbol cannot be empty')
  .max(30, 'Symbol must not exceed 30 characters')
  .regex(/^[A-Z0-9_]+(\/[A-Z0-9_]+)?$/, ERROR_MESSAGES.INVALID_SYMBOL_FORMAT);

/**
 * Trading order side validation schema
 */
export const OrderSideSchema = z.enum(ORDER_SIDES, {
  error: ERROR_MESSAGES.ORDER_SIDE_INVALID,
});

/**
 * Candle interval validation schema
 */
export const CandleIntervalSchema = z.enum(CANDLE_INTERVALS, {
  error: ERROR_MESSAGES.INVALID_CANDLE_INTERVAL,
});

/**
 * Query-string integer: digits only ("12abc", "1.5", "1e3" are rejected,
 * unlike Number.parseInt which silently truncates them).
 */
export const QueryIntegerSchema = z
  .string()
  .trim()
  .regex(/^\d+$/, ERROR_MESSAGES.INVALID_INTEGER)
  .transform((val) => Number(val))
  .pipe(z.number().int().max(Number.MAX_SAFE_INTEGER, ERROR_MESSAGES.INVALID_INTEGER));

/**
 * Query-string boolean: only "true"/"false"/"1"/"0" (plus real booleans in JSON bodies)
 */
export const BooleanFlagSchema = z.union(
  [
    z.boolean(),
    z.enum(['true', 'false', '1', '0']).transform((val) => val === 'true' || val === '1'),
  ],
  { error: 'Value must be true or false' },
);

/**
 * Pagination parameters schema
 */
export const PaginationSchema = z.object({
  page: QueryIntegerSchema.pipe(z.number().min(1, 'Page must be at least 1'))
    .optional()
    .transform((val) => val ?? DEFAULTS.PAGINATION_PAGE),
  limit: QueryIntegerSchema.pipe(
    z
      .number()
      .min(1, 'Limit must be at least 1')
      .max(DEFAULTS.MAX_PAGINATION_LIMIT, `Limit must not exceed ${DEFAULTS.MAX_PAGINATION_LIMIT}`),
  )
    .optional()
    .transform((val) => val ?? DEFAULTS.PAGINATION_LIMIT),
});

/**
 * Authorization header carrying a bearer token. Express lower-cases header names.
 */
export const BearerAuthHeaderSchema = z.looseObject({
  authorization: z
    .string({ error: ERROR_MESSAGES.INVALID_BEARER_TOKEN })
    .regex(/^Bearer \S+$/, ERROR_MESSAGES.INVALID_BEARER_TOKEN)
    .max(VALIDATION.MAX_TOKEN_LENGTH + 'Bearer '.length, ERROR_MESSAGES.TOKEN_TOO_LONG),
});

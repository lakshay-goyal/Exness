import { z } from 'zod';
import {
  SymbolSchema,
  CandleIntervalSchema,
  QueryIntegerSchema,
  BooleanFlagSchema,
} from './common.schemas.js';

/**
 * Candles/market data validation schemas
 * These schemas validate request payloads for candles endpoints
 */

/**
 * Schema for GET /candles
 * Validates query parameters for fetching candle data
 */
export const GetCandlesQuerySchema = z
  .object({
    symbol: SymbolSchema,
    interval: CandleIntervalSchema,
    limit: QueryIntegerSchema.pipe(
      z.number().min(1, 'Limit must be at least 1').max(1000, 'Limit must not exceed 1000'),
    ).optional(),
    startTime: QueryIntegerSchema.pipe(
      z.number().positive('Start time must be a positive timestamp'),
    ).optional(),
    endTime: QueryIntegerSchema.pipe(
      z.number().positive('End time must be a positive timestamp'),
    ).optional(),
  })
  .refine(
    (query) =>
      query.startTime === undefined ||
      query.endTime === undefined ||
      query.startTime <= query.endTime,
    { message: 'Start time must be before end time', path: ['startTime'] },
  );

/**
 * Schema for POST /candles/refresh
 * Validates request body for refreshing candle aggregates
 */
export const RefreshAggregatesSchema = z
  .object({
    symbol: SymbolSchema.optional(),
    interval: CandleIntervalSchema.optional(),
    force: BooleanFlagSchema.optional().transform((val) => val ?? false),
  })
  // Express 5 leaves req.body undefined when no body is sent; treat that as {}.
  .prefault({});

// Type exports for use in controllers
export type GetCandlesQueryInput = z.infer<typeof GetCandlesQuerySchema>;
export type RefreshAggregatesInput = z.infer<typeof RefreshAggregatesSchema>;

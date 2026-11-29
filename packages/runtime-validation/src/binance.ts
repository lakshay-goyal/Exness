import type { BinanceKlineItem } from '@repo/shared-contracts/runtime-validation';
import { z } from 'zod';

const decimalString = z.string().regex(/^-?\d+(\.\d+)?$/);

export const BinanceKlineItemSchema = z.tuple(
  [
    z.number().int().nonnegative(), // openTime
    decimalString, // open
    decimalString, // high
    decimalString, // low
    decimalString, // close
    decimalString, // volume
    z.number().int().nonnegative(), // closeTime
    z.string(), // quoteAssetVolume
    z.number().int().nonnegative(), // numberOfTrades
    z.string(), // takerBuyBaseAssetVolume
    z.string(), // takerBuyQuoteAssetVolume
  ],
  z.unknown(), // trailing "ignore" field (and any future additions)
) satisfies z.ZodType<BinanceKlineItem>;
export const BinanceKlinesResponseSchema = z.array(BinanceKlineItemSchema);

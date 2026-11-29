import { BinanceKlinesResponseSchema } from '@repo/runtime-validation/binance';
import { describe, expect, test } from 'bun:test';

const kline = [
  1700000000000,
  '1.0',
  '2.0',
  '0.5',
  '1.5',
  '100',
  1700000059999,
  '150',
  42,
  '50',
  '75',
  '0',
];

describe('BinanceKlinesResponseSchema', () => {
  test('accepts the documented kline tuple', () => {
    expect(BinanceKlinesResponseSchema.safeParse([kline]).success).toBe(true);
  });

  test('rejects an error object or a malformed row', () => {
    expect(
      BinanceKlinesResponseSchema.safeParse({ code: -1121, msg: 'Invalid symbol.' }).success,
    ).toBe(false);
    const badPrice = [...kline];
    badPrice[1] = 'abc';
    expect(BinanceKlinesResponseSchema.safeParse([badPrice]).success).toBe(false);
    expect(BinanceKlinesResponseSchema.safeParse([kline.slice(0, 5)]).success).toBe(false);
  });
});

import { CANDLE_INTERVALS } from '@repo/platform-config';
import {
  GetCandlesQuerySchema,
  RefreshAggregatesSchema,
} from '@repo/runtime-validation/schemas/candles.schemas';
import { describe, expect, test } from 'bun:test';

describe('GetCandlesQuerySchema', () => {
  test('accepts every interval the candles service serves', () => {
    for (const interval of CANDLE_INTERVALS) {
      expect(GetCandlesQuerySchema.safeParse({ symbol: 'BTC', interval }).success).toBe(true);
    }
  });

  test.each(['1w', '1M', '2m', ''])('rejects unsupported interval %p', (interval) => {
    expect(GetCandlesQuerySchema.safeParse({ symbol: 'BTC', interval }).success).toBe(false);
  });

  test('parses numeric params and rejects partial numbers', () => {
    expect(GetCandlesQuerySchema.parse({ symbol: 'BTC', interval: '1m', limit: '50' }).limit).toBe(
      50,
    );
    expect(
      GetCandlesQuerySchema.safeParse({ symbol: 'BTC', interval: '1m', limit: '50abc' }).success,
    ).toBe(false);
    expect(
      GetCandlesQuerySchema.safeParse({ symbol: 'BTC', interval: '1m', limit: '1001' }).success,
    ).toBe(false);
  });

  test('rejects startTime after endTime', () => {
    expect(
      GetCandlesQuerySchema.safeParse({
        symbol: 'BTC',
        interval: '1m',
        startTime: '200',
        endTime: '100',
      }).success,
    ).toBe(false);
  });
});

describe('RefreshAggregatesSchema', () => {
  test('treats a missing body as {} with force=false', () => {
    expect(RefreshAggregatesSchema.parse(undefined)).toEqual({ force: false });
  });

  test.each([
    [true, true],
    ['true', true],
    ['1', true],
    [false, false],
    ['0', false],
  ])('parses force=%p as %p', (force, expected) => {
    expect(RefreshAggregatesSchema.parse({ force }).force).toBe(expected);
  });

  test.each(['yes', 'TRUE', 2])('rejects ambiguous force=%p', (force) => {
    expect(RefreshAggregatesSchema.safeParse({ force }).success).toBe(false);
  });
});

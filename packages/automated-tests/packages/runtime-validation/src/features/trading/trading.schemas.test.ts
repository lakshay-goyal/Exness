import {
  CloseOrderSchema,
  CreateOrderSchema,
  GetOrdersQuerySchema,
} from '@repo/runtime-validation/schemas/trading.schemas';
import { describe, expect, test } from 'bun:test';

const validOrder = {
  symbol: 'BTC_USDC_PERP',
  type: 'buy',
  quantity: 0.5,
  leverage: 10,
  bid: 100_000,
  ask: 100_010,
};

describe('CreateOrderSchema', () => {
  test('accepts a valid order', () => {
    expect(CreateOrderSchema.safeParse(validOrder).success).toBe(true);
  });

  test('strips unknown fields such as a spoofed userId', () => {
    const parsed = CreateOrderSchema.parse({ ...validOrder, userId: 'someone-else' });
    expect('userId' in parsed).toBe(false);
  });

  test.each([
    ['leverage above max', { leverage: 101 }],
    ['fractional leverage', { leverage: 1.5 }],
    ['zero quantity', { quantity: 0 }],
    ['quantity above max', { quantity: 1_000_001 }],
    ['negative slippage', { slippage: -1 }],
    ['slippage above 100%', { slippage: 101 }],
    ['price above max', { bid: 2_000_000_000, ask: 2_000_000_001 }],
    ['ask below bid', { bid: 100, ask: 99 }],
    ['numeric string quantity', { quantity: '1' }],
    ['NaN', { quantity: Number.NaN }],
    ['Infinity', { ask: Number.POSITIVE_INFINITY }],
    ['bad side', { type: 'long' }],
    ['lowercase symbol', { symbol: 'btc' }],
    ['non-positive take profit', { takeProfit: 0 }],
  ])('rejects %s', (_name, override) => {
    expect(CreateOrderSchema.safeParse({ ...validOrder, ...override }).success).toBe(false);
  });

  test('accepts leverage at the 100 limit and zero slippage', () => {
    expect(CreateOrderSchema.safeParse({ ...validOrder, leverage: 100, slippage: 0 }).success).toBe(
      true,
    );
  });
});

describe('CloseOrderSchema', () => {
  test('accepts an id and rejects empty or oversized ids', () => {
    expect(CloseOrderSchema.safeParse({ orderId: 'abc' }).success).toBe(true);
    expect(CloseOrderSchema.safeParse({ orderId: '   ' }).success).toBe(false);
    expect(CloseOrderSchema.safeParse({ orderId: 'x'.repeat(129) }).success).toBe(false);
    expect(CloseOrderSchema.safeParse({ orderId: 42 }).success).toBe(false);
  });
});

describe('GetOrdersQuerySchema', () => {
  test('coerces digit strings', () => {
    expect(GetOrdersQuerySchema.parse({ limit: '10', offset: '0' })).toEqual({
      limit: 10,
      offset: 0,
    });
  });

  test.each(['12abc', '1.5', '-1', '0', '101', ''])('rejects limit %p', (limit) => {
    expect(GetOrdersQuerySchema.safeParse({ limit }).success).toBe(false);
  });

  test('rejects repeated query params (arrays)', () => {
    expect(GetOrdersQuerySchema.safeParse({ limit: ['1', '2'] }).success).toBe(false);
  });
});

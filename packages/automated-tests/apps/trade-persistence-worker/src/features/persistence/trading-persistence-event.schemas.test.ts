import { TradingPersistenceEventSchema } from '@repo/runtime-validation/trading-persistence-event.schemas';
import { describe, expect, test } from 'bun:test';

const closedOrder = {
  orderId: 'o1',
  userId: 'u1',
  symbol: 'btc',
  type: 'buy',
  quantity: 1,
  leverage: 10,
  openPrice: 100,
  closePrice: 110,
  openTime: 1,
  closeTime: 2,
  profitLoss: 10,
  takeProfit: null,
  stopLoss: 90,
  stippage: null,
  closeReason: 'manual',
};

describe('TradingPersistenceEventSchema', () => {
  test('accepts both persistence events', () => {
    expect(
      TradingPersistenceEventSchema.safeParse({
        function: 'createCloseOrder',
        message: closedOrder,
      }).success,
    ).toBe(true);
    expect(
      TradingPersistenceEventSchema.safeParse({
        function: 'createUser',
        message: { userId: 'u1', userEmail: 'a@b.co' },
      }).success,
    ).toBe(true);
  });

  test.each([
    ['unknown function', { function: 'deleteUser', message: {} }],
    ['string message', { function: 'createUser', message: '{"userId":"u1"}' }],
    ['missing userEmail', { function: 'createUser', message: { userId: 'u1' } }],
    [
      'string price',
      { function: 'createCloseOrder', message: { ...closedOrder, closePrice: '110' } },
    ],
    [
      'undefined takeProfit',
      { function: 'createCloseOrder', message: { ...closedOrder, takeProfit: undefined } },
    ],
    [
      'bad close reason',
      { function: 'createCloseOrder', message: { ...closedOrder, closeReason: 'x' } },
    ],
  ])('rejects %s', (_name, event) => {
    expect(TradingPersistenceEventSchema.safeParse(event).success).toBe(false);
  });
});

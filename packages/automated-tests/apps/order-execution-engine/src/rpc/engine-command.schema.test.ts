import { parseEngineCommand } from '@repo/runtime-validation/engine-command';
import { describe, expect, test } from 'bun:test';

const createOrder = {
  function: 'createOrder',
  userId: 'u1',
  symbol: 'BTC',
  type: 'buy',
  quantity: 1,
  leverage: 10,
  bid: 100,
  ask: 101,
  requestId: 'req-1',
};

describe('parseEngineCommand', () => {
  test.each([
    ['createOrder', createOrder],
    ['createOrder with numeric strings', { ...createOrder, quantity: '1', leverage: '10' }],
    ['createUser', { function: 'createUser', userId: 'u1', userEmail: 'a@b.co' }],
    ['createCloseOrder', { function: 'createCloseOrder', userId: 'u1', orderId: 'o1' }],
    ['getOpenOrder', { function: 'getOpenOrder', userId: 'u1' }],
    ['getCloseOrders', { function: 'getCloseOrders', userId: 'u1' }],
  ])('accepts %s', (_name, body) => {
    expect(parseEngineCommand(body).ok).toBe(true);
  });

  test.each([
    ['missing userId', { function: 'getOpenOrder' }],
    ['empty userId', { function: 'getOpenOrder', userId: '' }],
    ['object userId', { function: 'getOpenOrder', userId: { $ne: null } }],
    ['missing bid', { ...createOrder, bid: undefined }],
    ['boolean quantity', { ...createOrder, quantity: true }],
    ['NaN quantity', { ...createOrder, quantity: Number.NaN }],
    [
      'bad close reason',
      { function: 'createCloseOrder', userId: 'u1', orderId: 'o1', closeReason: 'x' },
    ],
    ['email without @', { function: 'createUser', userId: 'u1', userEmail: 'nope' }],
    ['unknown function', { function: 'dropTables', userId: 'u1' }],
    ['non-object', 'createOrder'],
  ])('rejects %s', (_name, body) => {
    expect(parseEngineCommand(body).ok).toBe(false);
  });

  test('strips fields that are not part of the command', () => {
    const result = parseEngineCommand({ ...createOrder, balance: 1e9 });
    expect(result.ok && 'balance' in result.command).toBe(false);
  });
});

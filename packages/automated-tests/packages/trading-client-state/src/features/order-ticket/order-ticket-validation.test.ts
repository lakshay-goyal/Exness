import { describe, expect, test } from 'bun:test';

import {
  initialTicket,
  type TicketState,
} from '../../../../../../trading-client-state/src/features/order-ticket/order-ticket-draft-slice';
import {
  estimateOrderTicketMargin,
  parseOrderTicketNumber,
  parsePositiveOrderTicketPrice,
  validateOrderTicketForSubmission,
} from '../../../../../../trading-client-state/src/features/order-ticket/order-ticket-validation';
import type { CryptoAsset } from '../../../../../../trading-client-state/src/shared/models/trading-view-models';

const asset: CryptoAsset = {
  symbol: 'BTC_USDC_PERP',
  name: 'Bitcoin',
  price: 100,
  bid: 99,
  ask: 101,
  change: 0,
  changePercent: 0,
  signal: 'buy',
};

const ticket = (overrides: Partial<TicketState> = {}): TicketState => ({
  ...initialTicket,
  ...overrides,
});

describe('validateOrderTicketForSubmission', () => {
  test('builds the create-order body from a valid ticket', () => {
    const result = validateOrderTicketForSubmission(
      ticket({ takeProfit: '120', stopLoss: '90' }),
      asset,
      'buy',
    );
    expect(result).toEqual({
      ok: true,
      body: {
        symbol: 'BTC_USDC_PERP',
        type: 'buy',
        quantity: 0.01,
        leverage: 100,
        bid: 99,
        ask: 101,
        slippage: 0.5,
        takeProfit: 120,
        stopLoss: 90,
      },
    });
  });

  const cases: [string, Partial<TicketState>, CryptoAsset | undefined, 'buy' | 'sell', string][] = [
    ['no market', {}, undefined, 'buy', 'Select a market first.'],
    ['no quote', {}, { ...asset, bid: 0 }, 'buy', 'Live bid and ask'],
    ['zero volume', { volume: '0' }, asset, 'buy', 'Volume must be greater than 0.'],
    ['text volume', { volume: 'abc' }, asset, 'buy', 'Volume must be a number'],
    ['volume with trailing text', { volume: '0.01abc' }, asset, 'buy', 'Volume must be a number'],
    ['volume in exponent form', { volume: '1e3' }, asset, 'buy', 'Volume must be a number'],
    [
      'take profit with thousands separator',
      { takeProfit: '60,000' },
      asset,
      'buy',
      'Take profit and stop loss must be positive',
    ],
    ['slippage with trailing text', { slippage: '0.5%' }, asset, 'buy', 'Slippage must be zero'],
    [
      'fractional leverage',
      { leverage: '1.5' },
      asset,
      'buy',
      'Leverage must be a positive whole number.',
    ],
    [
      'leverage with junk',
      { leverage: '10x' },
      asset,
      'buy',
      'Leverage must be a positive whole number.',
    ],
    ['negative slippage', { slippage: '-1' }, asset, 'buy', 'Slippage must be zero'],
    [
      'text take profit',
      { takeProfit: 'abc' },
      asset,
      'buy',
      'Take profit and stop loss must be positive',
    ],
    [
      'buy TP below ask',
      { takeProfit: '100' },
      asset,
      'buy',
      'take profit must be above the buy price',
    ],
    [
      'sell TP above bid',
      { takeProfit: '100' },
      asset,
      'sell',
      'take profit must be below the sell price',
    ],
    [
      'buy SL above ask',
      { stopLoss: '102' },
      asset,
      'buy',
      'stop loss must be below the buy price',
    ],
    [
      'sell SL below bid',
      { stopLoss: '98' },
      asset,
      'sell',
      'stop loss must be above the sell price',
    ],
  ];

  for (const [name, overrides, market, side, message] of cases) {
    test(`rejects ${name}`, () => {
      const result = validateOrderTicketForSubmission(ticket(overrides), market, side);
      expect(result.ok).toBe(false);
      if (!result.ok) expect(result.error).toContain(message);
    });
  }

  test('reads a decimal comma as a decimal point', () => {
    const result = validateOrderTicketForSubmission(
      ticket({ volume: '1,5', takeProfit: '120,5' }),
      asset,
      'buy',
    );
    expect(result.ok && result.body.quantity).toBe(1.5);
    expect(result.ok && result.body.takeProfit).toBe(120.5);
  });

  test('empty slippage, TP and SL are omitted', () => {
    const result = validateOrderTicketForSubmission(ticket({ slippage: '' }), asset, 'sell');
    expect(result.ok && result.body.slippage).toBeUndefined();
  });
});

describe('estimateOrderTicketMargin', () => {
  test('margin is full notional, matching the engine (leverage does not reduce it)', () => {
    const estimate = estimateOrderTicketMargin(ticket({ volume: '2', leverage: '50' }), asset, 500);
    expect(estimate.marginRequired).toBe(200);
    expect(estimate.freeMarginAfter).toBe(300);
    expect(estimate.leverage).toBe(50);
  });

  test('unknown asset or free margin yields nulls', () => {
    expect(estimateOrderTicketMargin(ticket(), null, 100).marginRequired).toBeNull();
    expect(estimateOrderTicketMargin(ticket(), asset, null).freeMarginAfter).toBeNull();
    expect(estimateOrderTicketMargin(ticket({ leverage: '0' }), asset, null).leverage).toBeNull();
  });
});

test('parsePositiveOrderTicketPrice keeps only positive numbers', () => {
  expect(parsePositiveOrderTicketPrice('12.5')).toBe(12.5);
  expect(parsePositiveOrderTicketPrice('')).toBeUndefined();
  expect(parsePositiveOrderTicketPrice('-1')).toBeUndefined();
  expect(parsePositiveOrderTicketPrice('60,000')).toBeUndefined();
});

describe('parseOrderTicketNumber', () => {
  const cases: [string, number | null][] = [
    ['0.01', 0.01],
    [' 2 ', 2],
    ['.5', 0.5],
    ['1,5', 1.5],
    ['60,000', null],
    ['1,000,000', null],
    ['1e3', null],
    ['0.01abc', null],
    ['-1', null],
    ['1.2.3', null],
    ['1,2.3', null],
    ['', null],
  ];
  for (const [input, expected] of cases) {
    test(`parses ${JSON.stringify(input)} as ${String(expected)}`, () => {
      expect(parseOrderTicketNumber(input)).toBe(expected);
    });
  }

  test('margin estimate treats an ambiguous volume as zero instead of truncating it', () => {
    expect(estimateOrderTicketMargin(ticket({ volume: '1,000' }), asset, 500).volume).toBe(0);
    expect(estimateOrderTicketMargin(ticket({ volume: '1,5' }), asset, 500).volume).toBe(1.5);
  });
});

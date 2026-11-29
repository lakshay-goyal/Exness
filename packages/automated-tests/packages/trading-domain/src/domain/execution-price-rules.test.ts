import { describe, expect, test } from 'bun:test';

import { priceNormalizer } from '../../../../../trading-domain/src/domain/execution-price-rules';

const quote = { asset: 'BTC_USDC_PERP', price: 100, bidValue: 99, askValue: 101, decimal: 8 };

describe('priceNormalizer.isFresh', () => {
  test('accepts a quote inside the age limit and rejects older or untimestamped ones', () => {
    expect(priceNormalizer.isFresh({ ...quote, updatedAt: 1000 }, 5000, 10_000)).toBe(true);
    expect(priceNormalizer.isFresh({ ...quote, updatedAt: 1000 }, 11_001, 10_000)).toBe(false);
    expect(priceNormalizer.isFresh(quote, 1000, 10_000)).toBe(false);
  });
});

describe('priceNormalizer.isWithinSlippage', () => {
  test('buy: accepts up to quoted + tolerance, and any cheaper price', () => {
    expect(priceNormalizer.isWithinSlippage('buy', 100, 100.5, 0.5)).toBe(true);
    expect(priceNormalizer.isWithinSlippage('buy', 100, 100.51, 0.5)).toBe(false);
    expect(priceNormalizer.isWithinSlippage('buy', 100, 50, 0.5)).toBe(true);
  });

  test('sell: accepts down to quoted - tolerance, and any higher price', () => {
    expect(priceNormalizer.isWithinSlippage('sell', 100, 99.5, 0.5)).toBe(true);
    expect(priceNormalizer.isWithinSlippage('sell', 100, 99.49, 0.5)).toBe(false);
    expect(priceNormalizer.isWithinSlippage('sell', 100, 150, 0.5)).toBe(true);
  });

  test('zero tolerance only accepts the quoted price or better', () => {
    expect(priceNormalizer.isWithinSlippage('buy', 100, 100, 0)).toBe(true);
    expect(priceNormalizer.isWithinSlippage('buy', 100, 100.01, 0)).toBe(false);
  });
});

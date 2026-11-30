import { describe, expect, test } from 'bun:test';

import {
  mapBackendTradeToClosedOrder,
  mapBackendTradeToOpenOrder,
} from '../../../../../../trading-client-state/src/features/orders/backend-trade-mappers';
import { closedTrade, openTrade } from '../../test-helpers.ts';

describe('mapBackendTradeToOpenOrder', () => {
  test('maps a backend open trade and computes PnL with the engine rule', () => {
    const order = mapBackendTradeToOpenOrder(openTrade({ symbol: 'btc' }));
    expect(order).toMatchObject({
      id: 'o1',
      symbol: 'BTC',
      type: 'Buy',
      volume: 2,
      leverage: 10,
      openPrice: 100,
      currentPrice: 110,
      pnl: 20,
      status: 'open',
    });
  });

  test('short PnL is open minus current', () => {
    expect(mapBackendTradeToOpenOrder(openTrade({ type: 'sell' })).pnl).toBe(-20);
  });

  test('falls back to open price and leverage 1 when fields are missing', () => {
    const order = mapBackendTradeToOpenOrder(
      openTrade({ currentPrice: undefined, leverage: undefined }),
    );
    expect(order.currentPrice).toBe(100);
    expect(order.leverage).toBe(1);
    expect(order.pnl).toBe(0);
  });

  test('normalises scaled integer stream prices', () => {
    expect(mapBackendTradeToOpenOrder(openTrade({ openPrice: 10_000_000_000 })).openPrice).toBe(
      100,
    );
  });

  test('accepts the legacy stippage field', () => {
    expect(
      mapBackendTradeToOpenOrder(openTrade({ slippage: undefined, stippage: 0.3 })).slippage,
    ).toBe(0.3);
  });
});

describe('mapBackendTradeToClosedOrder', () => {
  test('maps realised PnL and close reason', () => {
    expect(mapBackendTradeToClosedOrder(closedTrade())).toMatchObject({
      id: 'c1',
      type: 'Sell',
      pnl: 10,
      closePrice: 40,
      closeReason: 'take_profit',
      status: 'closed',
    });
  });

  test('defaults missing PnL to 0 and reason to manual', () => {
    const order = mapBackendTradeToClosedOrder(
      closedTrade({ profitLoss: undefined, closeReason: undefined }),
    );
    expect(order.pnl).toBe(0);
    expect(order.closeReason).toBe('manual');
  });
});

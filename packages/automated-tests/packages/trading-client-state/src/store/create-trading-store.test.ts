import { describe, expect, test } from 'bun:test';

import { fetchBalance } from '../../../../../trading-client-state/src/features/account/account-balance-slice';
import {
  symbolSelected,
  ticksReceived,
} from '../../../../../trading-client-state/src/features/market-data/market-quotes-slice';
import {
  selectMarket,
  ticketFieldChanged,
} from '../../../../../trading-client-state/src/features/order-ticket/order-ticket-draft-slice';
import {
  closeOrder,
  createOrder,
  fetchOpenOrders,
  refreshAccount,
} from '../../../../../trading-client-state/src/features/orders/trade-orders-slice';
import {
  sessionEnded,
  sessionUserUpdated,
} from '../../../../../trading-client-state/src/features/session/authenticated-session-slice';
import type { MarketTick } from '../../../../../trading-client-state/src/shared/models/trading-view-models';
import {
  selectAccountMetrics,
  selectAssetForSymbol,
  selectBalanceLoading,
  selectChartPositions,
  selectLiveOpenOrders,
  selectSessionPending,
} from '../../../../../trading-client-state/src/store/trading-state-selectors';
import { closedTrade, makeFakeGateway, makeStore, openTrade, signIn } from '../test-helpers.ts';

const tick = (symbol: string, bid: number, ask: number, at = 1): MarketTick => ({
  symbol,
  bid,
  ask,
  price: (bid + ask) / 2,
  at,
});

describe('session', () => {
  test('starts unknown, then authenticated, then anonymous', () => {
    const store = makeStore();
    expect(selectSessionPending(store.getState())).toBe(true);
    signIn(store);
    expect(store.getState().session).toMatchObject({ status: 'authenticated', token: 'token-1' });
    store.dispatch(sessionEnded());
    expect(store.getState().session).toEqual({ status: 'anonymous', token: null, user: null });
  });

  test('a new session clears the previous user’s trades, balance and ticket but keeps quotes', async () => {
    const gateway = makeFakeGateway();
    gateway.open = [openTrade()];
    const store = makeStore(gateway);
    signIn(store);
    store.dispatch(ticksReceived([tick('BTC_USDC_PERP', 99, 101)]));
    store.dispatch(ticketFieldChanged({ field: 'volume', value: '5' }));
    await store.dispatch(refreshAccount());
    expect(store.getState().trades.open.items).toHaveLength(1);

    signIn(store, 'token-2', 'user-2');
    const state = store.getState();
    expect(state.trades.open.items).toHaveLength(0);
    expect(state.account.balance).toBeNull();
    expect(state.ticket.volume).toBe('0.01');
    expect(state.market.assets.BTC_USDC_PERP).toBeDefined();
  });

  test('sessionUserUpdated keeps trades', async () => {
    const gateway = makeFakeGateway();
    gateway.open = [openTrade()];
    const store = makeStore(gateway);
    signIn(store);
    await store.dispatch(fetchOpenOrders());
    store.dispatch(sessionUserUpdated({ id: 'user-1', email: 'new@example.com' }));
    expect(store.getState().trades.open.items).toHaveLength(1);
    expect(store.getState().session.user?.email).toBe('new@example.com');
  });
});

describe('fetch thunks', () => {
  test('do nothing while signed out', async () => {
    const gateway = makeFakeGateway();
    const store = makeStore(gateway);
    await store.dispatch(refreshAccount());
    expect(gateway.contexts).toHaveLength(0);
  });

  test('pass the session token and map results', async () => {
    const gateway = makeFakeGateway();
    gateway.open = [openTrade()];
    gateway.closed = [closedTrade()];
    gateway.balance = 750;
    const store = makeStore(gateway);
    signIn(store);
    expect(selectBalanceLoading(store.getState())).toBe(true);
    await store.dispatch(refreshAccount());
    const state = store.getState();
    expect(gateway.contexts.every((ctx) => ctx.token === 'token-1')).toBe(true);
    expect(state.account.balance).toBe(750);
    expect(state.trades.open.items[0]?.type).toBe('Buy');
    expect(state.trades.closed.items[0]?.pnl).toBe(10);
    expect(selectBalanceLoading(state)).toBe(false);
  });

  test('a failed poll keeps rows and records the error', async () => {
    const gateway = makeFakeGateway();
    gateway.open = [openTrade()];
    const store = makeStore(gateway);
    signIn(store);
    await store.dispatch(fetchOpenOrders());
    gateway.fail.fetchOpenTrades = new Error('Engine offline');
    await store.dispatch(fetchOpenOrders());
    expect(store.getState().trades.open.items).toHaveLength(1);
    expect(store.getState().trades.open.error).toBe('Engine offline');
  });

  test('a failed balance poll keeps the last balance', async () => {
    const gateway = makeFakeGateway();
    const store = makeStore(gateway);
    signIn(store);
    await store.dispatch(fetchBalance());
    gateway.fail.fetchBalance = new Error('timeout');
    await store.dispatch(fetchBalance());
    expect(store.getState().account).toMatchObject({ balance: 1000, error: 'timeout' });
  });

  test('a response that lands after logout is dropped', async () => {
    let release: () => void = () => undefined;
    const gateway = makeFakeGateway();
    gateway.fetchOpenTrades = async () =>
      new Promise((resolve) => {
        release = () => {
          resolve([openTrade()]);
        };
      });
    const store = makeStore(gateway);
    signIn(store);
    const pending = store.dispatch(fetchOpenOrders());
    store.dispatch(sessionEnded());
    release();
    await pending;
    expect(store.getState().trades.open.items).toHaveLength(0);
  });

  test('aborting a request does not record an error', async () => {
    const gateway = makeFakeGateway();
    gateway.fetchOpenTrades = async ({ signal }) =>
      new Promise((_, reject) => {
        signal?.addEventListener('abort', () => {
          reject(new DOMException('aborted', 'AbortError'));
        });
      });
    const store = makeStore(gateway);
    signIn(store);
    const pending = store.dispatch(fetchOpenOrders());
    pending.abort();
    await pending;
    expect(store.getState().trades.open.error).toBeNull();
    expect(store.getState().trades.open.requestId).toBeNull();
    // An aborted first load is not a result: the view keeps showing loading.
    expect(store.getState().trades.open.loaded).toBe(false);
  });
});

describe('createOrder', () => {
  test('validates against the live quote, posts, resets TP/SL and refreshes', async () => {
    const gateway = makeFakeGateway();
    const store = makeStore(gateway);
    signIn(store);
    store.dispatch(ticksReceived([tick('BTC_USDC_PERP', 99, 101)]));
    store.dispatch(ticketFieldChanged({ field: 'takeProfit', value: '120' }));
    gateway.open = [openTrade({ orderId: 'order-1' })];

    const result = await store.dispatch(createOrder({ side: 'buy' })).unwrap();

    expect(result.orderId).toBe('order-1');
    expect(gateway.created[0]).toMatchObject({
      symbol: 'BTC_USDC_PERP',
      type: 'buy',
      takeProfit: 120,
    });
    const state = store.getState();
    expect(state.ticket.takeProfit).toBe('');
    expect(state.trades.open.items[0]?.id).toBe('order-1');
    expect(state.trades.creatingSide).toBeNull();
  });

  test('refetches the balance even when a balance poll was in flight', async () => {
    const gateway = makeFakeGateway();
    let releaseStale: (value: number) => void = () => undefined;
    let balanceCalls = 0;
    gateway.fetchBalance = async () => {
      balanceCalls += 1;
      if (balanceCalls === 1) {
        return new Promise<number>((resolve) => {
          releaseStale = resolve;
        });
      }
      return Promise.resolve(400);
    };
    const store = makeStore(gateway);
    signIn(store);
    store.dispatch(ticksReceived([tick('BTC_USDC_PERP', 99, 101)]));
    const stalePoll = store.dispatch(fetchBalance());

    await store.dispatch(createOrder({ side: 'buy' }));
    releaseStale(1000);
    await stalePoll;

    expect(balanceCalls).toBe(2);
    expect(store.getState().account.balance).toBe(400);
  });

  test('trades an explicit symbol instead of the selected one', async () => {
    const gateway = makeFakeGateway();
    const store = makeStore(gateway);
    signIn(store);
    store.dispatch(ticksReceived([tick('BTC_USDC_PERP', 99, 101), tick('ETH_USDC_PERP', 9, 11)]));
    await store.dispatch(createOrder({ side: 'sell', symbol: 'ETH_USDC_PERP' }));
    expect(gateway.created[0]?.symbol).toBe('ETH_USDC_PERP');
  });

  test('rejects with the validation message and never calls the backend', async () => {
    const gateway = makeFakeGateway();
    const store = makeStore(gateway);
    signIn(store);
    store.dispatch(ticksReceived([tick('BTC_USDC_PERP', 99, 101)]));
    store.dispatch(ticketFieldChanged({ field: 'volume', value: '0' }));
    const action = await store.dispatch(createOrder({ side: 'buy' }));
    expect(action.payload).toBe('Volume must be greater than 0.');
    expect(gateway.created).toHaveLength(0);
  });

  test('rejects when signed out', async () => {
    const store = makeStore();
    const action = await store.dispatch(createOrder({ side: 'buy' }));
    expect(action.payload).toBe('You need to sign in to trade.');
  });

  test('surfaces the backend error and keeps the ticket', async () => {
    const gateway = makeFakeGateway();
    gateway.fail.createTrade = Object.assign(new Error('x'), {
      response: { data: { message: 'Insufficient balance' } },
    });
    const store = makeStore(gateway);
    signIn(store);
    store.dispatch(ticksReceived([tick('BTC_USDC_PERP', 99, 101)]));
    store.dispatch(ticketFieldChanged({ field: 'takeProfit', value: '120' }));
    const action = await store.dispatch(createOrder({ side: 'buy' }));
    expect(action.payload).toBe('Insufficient balance');
    expect(store.getState().ticket.takeProfit).toBe('120');
    expect(store.getState().trades.creatingSide).toBeNull();
  });

  test('a second submit while one is in flight is ignored', async () => {
    const gateway = makeFakeGateway();
    const store = makeStore(gateway);
    signIn(store);
    store.dispatch(ticksReceived([tick('BTC_USDC_PERP', 99, 101)]));
    const first = store.dispatch(createOrder({ side: 'buy' }));
    expect(store.getState().trades.creatingSide).toBe('buy');
    const second = await store.dispatch(createOrder({ side: 'sell' }));
    expect(createOrder.rejected.match(second) && second.meta.condition).toBe(true);
    await first;
    expect(gateway.created).toHaveLength(1);
  });
});

describe('closeOrder', () => {
  test('tracks closing per order, removes the row and refreshes all lists', async () => {
    const gateway = makeFakeGateway();
    gateway.open = [openTrade({ orderId: 'a' }), openTrade({ orderId: 'b' })];
    const store = makeStore(gateway);
    signIn(store);
    await store.dispatch(refreshAccount());

    gateway.open = [openTrade({ orderId: 'b' })];
    gateway.closed = [closedTrade({ orderId: 'a' })];
    const pending = store.dispatch(closeOrder('a'));
    expect(store.getState().trades.closingIds).toEqual(['a']);
    await pending;

    const state = store.getState();
    expect(gateway.closedIds).toEqual(['a']);
    expect(state.trades.closingIds).toEqual([]);
    expect(state.trades.open.items.map((o) => o.id)).toEqual(['b']);
    expect(state.trades.closed.items.map((o) => o.id)).toEqual(['a']);
  });

  test('a failed close keeps the row and reports the error', async () => {
    const gateway = makeFakeGateway();
    gateway.open = [openTrade({ orderId: 'a' })];
    gateway.fail.closeTrade = new Error('Order not found');
    const store = makeStore(gateway);
    signIn(store);
    await store.dispatch(fetchOpenOrders());
    const action = await store.dispatch(closeOrder('a'));
    expect(action.payload).toBe('Order not found');
    expect(store.getState().trades.open.items).toHaveLength(1);
    expect(store.getState().trades.closingIds).toEqual([]);
  });
});

describe('selectMarket', () => {
  test('clears take profit and stop loss only when the market changes', () => {
    const store = makeStore();
    store.dispatch(ticksReceived([tick('BTC_USDC_PERP', 99, 101), tick('ETH_USDC_PERP', 9, 11)]));
    store.dispatch(ticketFieldChanged({ field: 'takeProfit', value: '120' }));
    store.dispatch(ticketFieldChanged({ field: 'volume', value: '3' }));

    store.dispatch(selectMarket('BTC_USDC_PERP'));
    expect(store.getState().ticket.takeProfit).toBe('120');

    store.dispatch(selectMarket('ETH_USDC_PERP'));
    expect(store.getState().market.selectedSymbol).toBe('ETH_USDC_PERP');
    expect(store.getState().ticket).toMatchObject({ takeProfit: '', stopLoss: '', volume: '3' });
  });
});

describe('selectors', () => {
  test('marks open orders to the live exit price and reuses unchanged rows', async () => {
    const gateway = makeFakeGateway();
    gateway.open = [
      openTrade({ symbol: 'BTC', type: 'buy' }),
      openTrade({
        orderId: 'e',
        symbol: 'ETH',
        type: 'sell',
        openPrice: 10,
        currentPrice: 10,
        quantity: 1,
      }),
    ];
    const store = makeStore(gateway);
    signIn(store);
    await store.dispatch(fetchOpenOrders());
    store.dispatch(ticksReceived([tick('BTC_USDC_PERP', 120, 122), tick('ETH_USDC_PERP', 8, 9)]));

    const first = selectLiveOpenOrders(store.getState());
    expect(first[0]?.currentPrice).toBe(120); // long closes on bid
    expect(first[0]?.pnl).toBe(40);
    expect(first[1]?.currentPrice).toBe(9); // short closes on ask
    expect(first[1]?.pnl).toBe(1);

    store.dispatch(ticksReceived([tick('ETH_USDC_PERP', 7, 8, 2)]));
    const second = selectLiveOpenOrders(store.getState());
    expect(second[0]).toBe(first[0]);
    expect(second[1]).not.toBe(first[1]);
  });

  test('account metrics reserve full notional margin like the engine', async () => {
    const gateway = makeFakeGateway();
    gateway.balance = 800;
    gateway.open = [openTrade({ quantity: 2, openPrice: 100, currentPrice: 110, leverage: 10 })];
    gateway.closed = [closedTrade({ profitLoss: 5 })];
    const store = makeStore(gateway);
    signIn(store);
    await store.dispatch(refreshAccount());
    expect(selectAccountMetrics(store.getState())).toMatchObject({
      balance: 800,
      reservedMargin: 200,
      floatingPnl: 20,
      equity: 1020,
      freeMargin: 820,
      realizedPnl: 5,
      openCount: 1,
    });
    expect(selectAccountMetrics(store.getState()).marginLevel).toBeCloseTo(510);
  });

  test('metrics are null-safe before the balance arrives', () => {
    const metrics = selectAccountMetrics(makeStore().getState());
    expect(metrics.equity).toBeNull();
    expect(metrics.marginLevel).toBeNull();
  });

  test('chart positions follow the selected market; assets resolve by any symbol spelling', async () => {
    const gateway = makeFakeGateway();
    gateway.open = [openTrade({ symbol: 'BTC' }), openTrade({ orderId: 'e', symbol: 'ETH' })];
    const store = makeStore(gateway);
    signIn(store);
    await store.dispatch(fetchOpenOrders());
    store.dispatch(ticksReceived([tick('BTC_USDC_PERP', 99, 101), tick('ETH_USDC_PERP', 9, 11)]));
    expect(store.getState().market.selectedSymbol).toBe('BTC_USDC_PERP');
    expect(selectChartPositions(store.getState()).map((o) => o.id)).toEqual(['o1']);
    store.dispatch(symbolSelected('ETH_USDC_PERP'));
    expect(selectChartPositions(store.getState()).map((o) => o.id)).toEqual(['e']);
    expect(selectAssetForSymbol(store.getState(), 'ethusdt')?.symbol).toBe('ETH_USDC_PERP');
    expect(selectAssetForSymbol(store.getState(), '')).toBeNull();
  });
});

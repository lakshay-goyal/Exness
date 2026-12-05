import type {
  ClosedOrder,
  CloseOrderCommand,
  EngineResponse,
  TradingUser,
} from '@repo/shared-contracts';
import type {
  CloseOpenOrderOptions,
  CloseOutcome,
} from '@repo/shared-contracts/order-execution-engine/features/orders/close-order.handler';
import { api, getTradingDatabase } from '@repo/trading-database';
import { marketSymbolMapper, orderCalculator, priceNormalizer } from '@repo/trading-domain';
import { ENGINE_CONFIG } from '@repo/utils';

import { publishPersistenceEvent } from '../../infrastructure/trade-persistence-event-publisher.js';
import { prices } from '../engine-state/live-execution-prices.js';
import { closeOrders, openOrders } from '../engine-state/open-and-closed-orders.js';
import { users } from '../engine-state/trading-users.js';

// Orders with a close in flight. Price ticks arrive many times per second, so
// without this guard one SL/TP trigger would fire a Convex call per tick until
// the first close completes.
const closing = new Set<string>();

const removeOpenOrder = (orderId: string): void => {
  const index = openOrders.findIndex((order) => order.orderId === orderId);
  if (index !== -1) {
    openOrders.splice(index, 1);
  }
};

/** Settles margin and P/L for an owned position, removes it from memory, and publishes history. Shared by manual and SL/TP closes; concurrent closes are guarded. */
export const settleAndCloseOpenOrder = async ({
  orderId,
  userId,
  closeReason = 'manual',
}: CloseOpenOrderOptions): Promise<CloseOutcome> => {
  const order = openOrders.find((candidate) => candidate.orderId === orderId);
  if (!order || order.userId !== userId || closing.has(orderId)) {
    return { success: false, error: 'Order not found' };
  }

  const priceData = priceNormalizer.findPriceForSymbol(prices, order.symbol);
  if (!priceData) {
    console.error(
      `Price data not found for symbol: ${order.symbol} (expected asset: ${marketSymbolMapper.getPriceAssetName(order.symbol)})`,
    );
    console.error(
      'Available price assets:',
      prices.map((price) => price.asset),
    );
    return { success: false, error: 'Price data not found' };
  }
  // SL/TP closes run on the tick that just updated this price. A manual close
  // must not settle on a quote left over from before a feed outage.
  if (
    closeReason === 'manual' &&
    !priceNormalizer.isFresh(priceData, Date.now(), ENGINE_CONFIG.MAX_PRICE_AGE_MS)
  ) {
    console.error('No fresh market price for close', { orderId, userId, symbol: order.symbol });
    return { success: false, error: 'Market price unavailable. Please try again in a moment.' };
  }

  // Buy orders close at the bid, sell orders at the ask.
  const closePrice = priceNormalizer.getExitPrice(order, priceData);
  const profitLoss = orderCalculator.getProfitLoss(order, closePrice);
  const reservedMargin = orderCalculator.getMargin(order.quantity, order.openPrice, order.leverage);
  const closedOrder: ClosedOrder = {
    orderId: order.orderId,
    userId: order.userId,
    symbol: order.symbol,
    type: order.type,
    quantity: order.quantity,
    leverage: order.leverage,
    takeProfit: order.takeProfit ?? null,
    stopLoss: order.stopLoss ?? null,
    stippage: order.stippage ?? null,
    openPrice: order.openPrice,
    closePrice,
    openTime: order.openTime,
    closeTime: new Date(),
    profitLoss,
    closeReason,
  };
  const historyRecord = {
    orderId: closedOrder.orderId,
    userId: closedOrder.userId,
    symbol: closedOrder.symbol,
    type: closedOrder.type,
    quantity: closedOrder.quantity,
    leverage: closedOrder.leverage,
    openPrice: closedOrder.openPrice,
    closePrice: closedOrder.closePrice,
    openTime: closedOrder.openTime.getTime(),
    closeTime: closedOrder.closeTime.getTime(),
    profitLoss: closedOrder.profitLoss,
    takeProfit: closedOrder.takeProfit ?? null,
    stopLoss: closedOrder.stopLoss ?? null,
    stippage: closedOrder.stippage ?? null,
    closeReason,
  };

  closing.add(orderId);
  try {
    // Credit margin ± P&L, delete the open position and write the history row
    // in one transaction; a concurrent second close of the same order is
    // rejected by Convex. One retry covers a lost response: Convex reports a
    // close that already committed as `alreadyClosed` instead of crediting twice.
    const settle = () =>
      getTradingDatabase().mutation(api.engine.closePosition, {
        orderId,
        userId,
        balanceAdjustment: reservedMargin + profitLoss,
        closedOrder: historyRecord,
      });
    let settlement;
    try {
      settlement = await settle().catch((firstError: unknown) => {
        console.error('closePosition failed, retrying once:', { orderId, userId }, firstError);
        return settle();
      });
    } catch (balanceUpdateError) {
      console.error('Failed to update user balance while closing order:', balanceUpdateError);
      return { success: false, error: 'Failed to update balance' };
    }

    if (!settlement.ok) {
      if (settlement.reason === 'order_not_found') {
        removeOpenOrder(orderId); // stale in memory — already settled in Convex
        return { success: false, error: 'Order not found' };
      }
      return { success: false, error: 'Failed to update balance' };
    }

    removeOpenOrder(orderId);
    const inMemoryUser = users.find((user: TradingUser) => user.userId === userId);
    if (inMemoryUser) {
      inMemoryUser.balance = settlement.balance;
    }

    closeOrders.unshift(closedOrder);
    if (closeOrders.length > ENGINE_CONFIG.MAX_IN_MEMORY_CLOSED_ORDERS) {
      closeOrders.length = ENGINE_CONFIG.MAX_IN_MEMORY_CLOSED_ORDERS;
    }

    // The history row is already written by closePosition; the stream event is
    // kept for engines/Convex deployments that predate that and is applied
    // idempotently (recordClosed returns 'duplicate').
    await publishPersistenceEvent({ function: 'createCloseOrder', message: historyRecord });

    return { success: true, order: closedOrder };
  } finally {
    closing.delete(orderId);
  }
};

/** Handles a manual close RPC request and encodes the settlement result in the existing response envelope. */
export const handleCloseOrderCommand = async (
  command: CloseOrderCommand,
): Promise<EngineResponse> => {
  const requestId = command.requestId || command.correlationId;
  const reply = (message: unknown): EngineResponse => ({
    function: 'createCloseOrder',
    message: JSON.stringify(message),
    requestId,
    correlationId: requestId,
  });

  if (!users.some((user: TradingUser) => user.userId === command.userId)) {
    return reply({ error: 'User not found', userId: command.userId });
  }

  const outcome = await settleAndCloseOpenOrder({
    orderId: command.orderId,
    userId: command.userId,
    closeReason: 'manual',
  });

  return outcome.success
    ? reply(outcome.order)
    : reply({ error: outcome.error, orderId: command.orderId });
};

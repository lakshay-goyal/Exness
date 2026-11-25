import type { ClosedOrder, CloseOrderCommand, CloseReason, EngineResponse, TradingUser } from '@repo/types';
import { api, getDb } from '@repo/db';
import { marketSymbolMapper, orderCalculator, priceNormalizer } from '@repo/trading-core';
import { users } from '../state/users.js';
import { closeOrders, openOrders } from '../state/orders.js';
import { prices } from '../state/prices.js';
import { publishPersistenceEvent } from '../../infrastructure/persistence-events.js';

type CloseOpenOrderOptions = {
  orderId: string;
  userId: string;
  closeReason?: CloseReason;
};

type CloseOutcome = { success: true; order: ClosedOrder } | { success: false; error: string };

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

export const closeOpenOrder = async ({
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

  // Buy orders close at the bid, sell orders at the ask.
  const closePrice = priceNormalizer.getExitPrice(order, priceData);
  const profitLoss = orderCalculator.getProfitLoss(order, closePrice);
  const reservedMargin = orderCalculator.getMargin(order.quantity, order.openPrice, order.leverage);

  closing.add(orderId);
  try {
    // Credit margin ± P&L and delete the open position in one transaction; a
    // concurrent second close of the same order is rejected by Convex.
    let settlement;
    try {
      settlement = await getDb().mutation(api.engine.closePosition, {
        orderId,
        userId,
        balanceAdjustment: reservedMargin + profitLoss,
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
    closeOrders.unshift(closedOrder);

    await publishPersistenceEvent({
      function: 'createCloseOrder',
      message: {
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
      },
    });

    return { success: true, order: closedOrder };
  } finally {
    closing.delete(orderId);
  }
};

export const createCloseOrderFunction = async (command: CloseOrderCommand): Promise<EngineResponse> => {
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

  const outcome = await closeOpenOrder({
    orderId: command.orderId,
    userId: command.userId,
    closeReason: 'manual',
  });

  return outcome.success ? reply(outcome.order) : reply({ error: outcome.error, orderId: command.orderId });
};

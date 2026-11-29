import { orderCalculator, priceNormalizer } from '@repo/trading-core';
import type { EngineResponse, GetUserOrdersCommand } from '@repo/types';

import { openOrders } from '../state/orders.js';
import { prices } from '../state/prices.js';

export const getOpenOrderFunction = (command: GetUserOrdersCommand): EngineResponse => {
  const enhancedOrders = openOrders
    .filter((order) => order.userId === command.userId)
    .map((order) => {
      const priceData = priceNormalizer.findPriceForSymbol(prices, order.symbol);
      return {
        ...order,
        currentPrice: orderCalculator.getCurrentOpenOrderPrice(order, priceData),
        status: 'open',
      };
    });

  const requestId = command.requestId || command.correlationId;
  return {
    function: 'getOpenOrder',
    message: JSON.stringify(enhancedOrders),
    requestId,
    correlationId: requestId,
  };
};

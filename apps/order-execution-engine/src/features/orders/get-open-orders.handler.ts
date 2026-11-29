import type { EngineResponse, GetUserOrdersCommand } from '@repo/shared-contracts';
import { orderCalculator, priceNormalizer } from '@repo/trading-domain';

import { prices } from '../engine-state/live-execution-prices.js';
import { openOrders } from '../engine-state/open-and-closed-orders.js';

/** Returns this user's in-memory open positions with current prices and the original RPC correlation identifiers. */
export const handleGetOpenOrdersCommand = (command: GetUserOrdersCommand): EngineResponse => {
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

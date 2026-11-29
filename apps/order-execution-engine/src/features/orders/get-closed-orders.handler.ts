import type { EngineResponse, GetUserOrdersCommand, TradingUser } from '@repo/shared-contracts';

import { closeOrders } from '../engine-state/open-and-closed-orders.js';
import { users } from '../engine-state/trading-users.js';

// Closed orders seen by this engine instance. The full history lives in
// Convex (backend GET /api/v1/trade/close reads it directly).
/** Returns user history observed by this engine instance. Full persisted history is read from Convex by the API. */
export const handleGetClosedOrdersCommand = (command: GetUserOrdersCommand): EngineResponse => {
  const requestId = command.requestId || command.correlationId;
  const known = users.some((user: TradingUser) => user.userId === command.userId);

  const userCloseOrders = known
    ? closeOrders
        .filter((order) => order.userId === command.userId)
        .map((order) => ({ ...order, status: 'closed' }))
    : [];

  return {
    function: 'getCloseOrders',
    message: JSON.stringify(userCloseOrders),
    requestId,
    correlationId: requestId,
  };
};

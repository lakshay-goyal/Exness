import type { EngineResponse, GetUserOrdersCommand, TradingUser } from '@repo/types';

import { closeOrders } from '../state/orders.js';
import { users } from '../state/users.js';

// Closed orders seen by this engine instance. The full history lives in
// Convex (backend GET /api/v1/trade/close reads it directly).
export const getCloseOrdersFunction = (command: GetUserOrdersCommand): EngineResponse => {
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

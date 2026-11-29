import type { EngineCommand, EngineResponse } from '@repo/shared-contracts';
import type { EngineCommandHandlers } from '@repo/shared-contracts/order-execution-engine/features/command-dispatch/engine-command-dispatcher';

import { handleCloseOrderCommand } from '../orders/close-order.handler.js';
import { handleCreateOrderCommand } from '../orders/create-order.handler.js';
import { handleGetClosedOrdersCommand } from '../orders/get-closed-orders.handler.js';
import { handleGetOpenOrdersCommand } from '../orders/get-open-orders.handler.js';
import { handleRegisterTradingUserCommand } from '../users/register-trading-user.handler.js';

const handlers: EngineCommandHandlers = {
  createCloseOrder: handleCloseOrderCommand,
  createUser: handleRegisterTradingUserCommand,
  createOrder: handleCreateOrderCommand,
  getOpenOrder: handleGetOpenOrdersCommand,
  getCloseOrders: handleGetClosedOrdersCommand,
};

// The RPC server only admits known function names (rpc/engine-server.ts).
/** Dispatches a validated engine RPC command to the handler for its wire-level function name. */
export const dispatchEngineCommand = async (command: EngineCommand): Promise<EngineResponse> => {
  const handler = handlers[command.function] as (
    input: EngineCommand,
  ) => EngineResponse | Promise<EngineResponse>;
  return handler(command);
};

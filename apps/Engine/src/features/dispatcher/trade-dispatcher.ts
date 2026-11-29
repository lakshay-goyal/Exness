import type { EngineCommand, EngineResponse } from '@repo/types';
import type { Handlers } from '@repo/types/engine/features/dispatcher/trade-dispatcher';

import { createCloseOrderFunction } from '../orders/close-order.handler.js';
import { createOrderFunction } from '../orders/create-order.handler.js';
import { getCloseOrdersFunction } from '../orders/get-closed-orders.handler.js';
import { getOpenOrderFunction } from '../orders/get-open-orders.handler.js';
import { createUserFunction } from '../users/create-user.handler.js';

const handlers: Handlers = {
  createCloseOrder: createCloseOrderFunction,
  createUser: createUserFunction,
  createOrder: createOrderFunction,
  getOpenOrder: getOpenOrderFunction,
  getCloseOrders: getCloseOrdersFunction,
};

// The RPC server only admits known function names (rpc/engine-server.ts).
export const tradeFunction = async (command: EngineCommand): Promise<EngineResponse> => {
  const handler = handlers[command.function] as (
    input: EngineCommand,
  ) => EngineResponse | Promise<EngineResponse>;
  return handler(command);
};

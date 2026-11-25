import type { EngineCommand, EngineResponse } from '@repo/types';
import { createUserFunction } from '../users/create-user.handler.js';
import { createOrderFunction } from '../orders/create-order.handler.js';
import { getOpenOrderFunction } from '../orders/get-open-orders.handler.js';
import { getCloseOrdersFunction } from '../orders/get-closed-orders.handler.js';
import { createCloseOrderFunction } from '../orders/close-order.handler.js';

type Handlers = {
  [Name in EngineCommand['function']]: (
    command: Extract<EngineCommand, { function: Name }>,
  ) => EngineResponse | Promise<EngineResponse>;
};

const handlers: Handlers = {
  createCloseOrder: createCloseOrderFunction,
  createUser: createUserFunction,
  createOrder: createOrderFunction,
  getOpenOrder: getOpenOrderFunction,
  getCloseOrders: getCloseOrdersFunction,
};

// The RPC server only admits known function names (rpc/engine-server.ts).
export const tradeFunction = async (command: EngineCommand): Promise<EngineResponse> => {
  const handler = handlers[command.function] as (input: EngineCommand) => EngineResponse | Promise<EngineResponse>;
  return handler(command);
};

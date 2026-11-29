import type { CloseReason } from './trading';

export const ENGINE_COMMAND_NAMES = [
  'createUser',
  'createOrder',
  'createCloseOrder',
  'getOpenOrder',
  'getCloseOrders',
] as const;

export type EngineCommandName = (typeof ENGINE_COMMAND_NAMES)[number];

export interface CorrelatedStreamMessage {
  requestId?: string;
  correlationId?: string;
}

export interface CreateUserCommand extends CorrelatedStreamMessage {
  function: 'createUser';
  userId: string;
  userEmail: string;
}

export interface CreateOrderCommand extends CorrelatedStreamMessage {
  function: 'createOrder';
  userId: string;
  symbol: string;
  type: string;
  quantity: number | string;
  leverage: number | string;
  bid: number | string;
  ask: number | string;
  slippage?: number | string;
  takeProfit?: number | string;
  stopLoss?: number | string;
}

export interface CloseOrderCommand extends CorrelatedStreamMessage {
  function: 'createCloseOrder';
  orderId: string;
  userId: string;
  closeReason?: CloseReason;
}

export interface GetUserOrdersCommand extends CorrelatedStreamMessage {
  function: 'getOpenOrder' | 'getCloseOrders';
  userId: string;
}

export type EngineCommand =
  | CreateUserCommand
  | CreateOrderCommand
  | CloseOrderCommand
  | GetUserOrdersCommand;

// Reply to a POST /rpc call on the engine container. `message` keeps the
// historical encoding (usually a JSON string) so backend parsing is unchanged.
export interface EngineResponse extends CorrelatedStreamMessage {
  function: string;
  message?: unknown;
}

// Persistence events: engine -> Upstash stream `stream:dbStorage` -> DBstorage
// -> Convex. Times are epoch milliseconds.
export interface ClosedOrderEvent {
  orderId: string;
  userId: string;
  symbol: string;
  type: string;
  quantity: number;
  leverage: number;
  openPrice: number;
  closePrice: number;
  openTime: number;
  closeTime: number;
  profitLoss: number;
  takeProfit: number | null;
  stopLoss: number | null;
  stippage: number | null;
  closeReason: CloseReason;
}

export type TradingPersistenceEvent =
  | { function: 'createCloseOrder'; message: ClosedOrderEvent }
  | { function: 'createUser'; message: { userId: string; userEmail: string } };

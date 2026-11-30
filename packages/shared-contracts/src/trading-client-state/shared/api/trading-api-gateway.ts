import type {
  BackendClosedTrade,
  BackendOpenTrade,
  CreateTradePayload,
} from '@repo/shared-contracts';

export interface TradingApiRequestContext {
  /** Session token from the store; a gateway may ignore it and use its own token source. */
  token: string | null;
  signal?: AbortSignal;
}

export interface TradingApiGateway {
  fetchBalance: (ctx: TradingApiRequestContext) => Promise<number>;
  fetchOpenTrades: (ctx: TradingApiRequestContext) => Promise<BackendOpenTrade[]>;
  fetchClosedTrades: (ctx: TradingApiRequestContext) => Promise<BackendClosedTrade[]>;
  createTrade: (
    payload: CreateTradePayload,
    ctx: TradingApiRequestContext,
  ) => Promise<{ orderId?: string }>;
  closeTrade: (orderId: string, ctx: TradingApiRequestContext) => Promise<void>;
}

export interface TradingThunkDependencies {
  gateway: TradingApiGateway;
}

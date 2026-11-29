import type { BackendClosedTrade, BackendOpenTrade, CreateTradePayload } from '@repo/types';

export interface RequestContext {
  /** Session token from the store; a gateway may ignore it and use its own token source. */
  token: string | null;
  signal?: AbortSignal;
}

export interface TradingGateway {
  fetchBalance: (ctx: RequestContext) => Promise<number>;
  fetchOpenTrades: (ctx: RequestContext) => Promise<BackendOpenTrade[]>;
  fetchClosedTrades: (ctx: RequestContext) => Promise<BackendClosedTrade[]>;
  createTrade: (payload: CreateTradePayload, ctx: RequestContext) => Promise<{ orderId?: string }>;
  closeTrade: (orderId: string, ctx: RequestContext) => Promise<void>;
}

export interface ThunkExtra {
  gateway: TradingGateway;
}

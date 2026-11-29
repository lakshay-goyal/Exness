import type { BackendClosedTrade, BackendOpenTrade, CreateTradePayload } from '@repo/types';
import type { RequestContext, TradingGateway } from '@repo/types/state/gateway';
import type { TradingStore } from '@repo/types/state/store';

export type TestStore = TradingStore;

export interface FakeGateway extends TradingGateway {
  balance: number;
  open: BackendOpenTrade[];
  closed: BackendClosedTrade[];
  created: CreateTradePayload[];
  closedIds: string[];
  contexts: RequestContext[];
  fail: Partial<Record<keyof TradingGateway, Error>>;
}

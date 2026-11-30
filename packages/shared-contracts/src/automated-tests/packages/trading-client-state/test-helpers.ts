import type {
  BackendClosedTrade,
  BackendOpenTrade,
  CreateTradePayload,
} from '@repo/shared-contracts';
import type {
  TradingApiGateway,
  TradingApiRequestContext,
} from '@repo/shared-contracts/trading-client-state/shared/api/trading-api-gateway';
import type { TradingStore } from '@repo/shared-contracts/trading-client-state/store/create-trading-store';

export type TestStore = TradingStore;

export interface FakeGateway extends TradingApiGateway {
  balance: number;
  open: BackendOpenTrade[];
  closed: BackendClosedTrade[];
  created: CreateTradePayload[];
  closedIds: string[];
  contexts: TradingApiRequestContext[];
  fail: Partial<Record<keyof TradingApiGateway, Error>>;
}

import type {
  CloseOrder,
  CryptoAsset,
  OpenOrder,
} from '@repo/shared-contracts/trading-client-state/shared/models/trading-view-models';

export type TradeKind = 'open' | 'closed';

export type SelectedTradeDetails =
  | { status: 'open'; trade: OpenOrder; asset: CryptoAsset | null }
  | { status: 'closed'; trade: CloseOrder };

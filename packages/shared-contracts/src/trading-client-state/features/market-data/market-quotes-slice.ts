import type {
  CryptoAsset,
  PriceHistory,
} from '@repo/shared-contracts/trading-client-state/shared/models/trading-view-models';

export interface MarketState {
  /** Live quotes keyed by canonical stream symbol. Only entries that changed get a new reference. */
  assets: Record<string, CryptoAsset>;
  selectedSymbol: string | null;
  /** Sparkline samples + first-seen price per symbol, sampled on a fixed cadence. */
  history: PriceHistory;
  lastUpdate: number | null;
}

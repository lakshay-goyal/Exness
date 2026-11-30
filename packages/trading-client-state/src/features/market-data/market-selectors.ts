import { createSelector } from '@reduxjs/toolkit';

import type { CryptoAsset, PriceHistory } from '../../shared/models/trading-view-models';
import type { TradingState } from '../../store/trading-store-contracts';
import { findAssetForSymbol } from '../orders/client-order-calculations';

/* ---------------------------------------------------------------- market */

export const selectAssetsMap = (state: TradingState): Record<string, CryptoAsset> =>
  state.market.assets;

export const selectHistory = (state: TradingState): PriceHistory => state.market.history;

export const selectSelectedSymbol = (state: TradingState): string | null =>
  state.market.selectedSymbol;

export const selectLastMarketUpdate = (state: TradingState): number | undefined =>
  state.market.lastUpdate ?? undefined;

export const selectMarketConnected = (state: TradingState): boolean =>
  Object.keys(state.market.assets).length > 0;

export const selectSortedAssets = createSelector([selectAssetsMap], (assets) =>
  Object.values(assets).sort((a, b) => a.symbol.localeCompare(b.symbol)),
);

export const selectSelectedAsset = (state: TradingState): CryptoAsset | null => {
  const symbol = state.market.selectedSymbol;
  return symbol === null ? null : (state.market.assets[symbol] ?? null);
};

/** Live quote for any spelling of a symbol (route params, order symbols). */
export const selectAssetForSymbol = (state: TradingState, symbol: string): CryptoAsset | null =>
  symbol === '' ? null : (findAssetForSymbol(symbol, state.market.assets) ?? null);

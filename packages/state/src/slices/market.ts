import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { marketSymbolMapper } from '@repo/trading-core';
import type { CryptoAsset, MarketTick, PriceHistory } from '../model';

export const MAX_HISTORY_SAMPLES = 80;
export const DEFAULT_SYMBOL = 'BTC_USDC_PERP';

export interface MarketState {
  /** Live quotes keyed by canonical stream symbol. Only entries that changed get a new reference. */
  assets: Record<string, CryptoAsset>;
  selectedSymbol: string | null;
  /** Sparkline samples + first-seen price per symbol, sampled on a fixed cadence. */
  history: PriceHistory;
  lastUpdate: number | null;
}

const initialState: MarketState = {
  assets: {},
  selectedSymbol: null,
  history: {},
  lastUpdate: null,
};

/**
 * Market data is public, so it survives login/logout: quotes stay on screen
 * instead of blanking while a new session starts.
 */
const marketSlice = createSlice({
  name: 'market',
  initialState,
  reducers: {
    /**
     * Applies a batch of ticks (coalesced to the latest tick per symbol) in one
     * state update, so a burst of socket messages costs one render.
     */
    ticksReceived(state, action: PayloadAction<MarketTick[]>) {
      for (const tick of action.payload) {
        const prev = state.assets[tick.symbol];
        if (prev !== undefined) {
          if (prev.price === tick.price && prev.bid === tick.bid && prev.ask === tick.ask) continue;
          const change = tick.price - prev.price;
          prev.change = change;
          prev.changePercent = prev.price === 0 ? 0 : (change / prev.price) * 100;
          prev.signal = change >= 0 ? 'buy' : 'sell';
          prev.price = tick.price;
          prev.bid = tick.bid;
          prev.ask = tick.ask;
          prev.lastUpdated = tick.at;
        } else {
          state.assets[tick.symbol] = {
            symbol: tick.symbol,
            name: marketSymbolMapper.getMarketName(tick.symbol),
            price: tick.price,
            bid: tick.bid,
            ask: tick.ask,
            change: 0,
            changePercent: 0,
            signal: 'buy',
            lastUpdated: tick.at,
          };
        }
        if (state.lastUpdate === null || tick.at > state.lastUpdate) state.lastUpdate = tick.at;
      }

      if (state.selectedSymbol === null) {
        const symbols = Object.keys(state.assets).sort();
        state.selectedSymbol =
          DEFAULT_SYMBOL in state.assets ? DEFAULT_SYMBOL : (symbols[0] ?? null);
      }
    },
    /** Appends the current price of every market to its sparkline. */
    historySampled(state) {
      for (const [symbol, asset] of Object.entries(state.assets)) {
        if (!Number.isFinite(asset.price) || asset.price <= 0) continue;
        const entry = state.history[symbol];
        if (entry === undefined) {
          state.history[symbol] = { open: asset.price, samples: [asset.price] };
          continue;
        }
        entry.samples.push(asset.price);
        if (entry.samples.length > MAX_HISTORY_SAMPLES)
          entry.samples.splice(0, entry.samples.length - MAX_HISTORY_SAMPLES);
      }
    },
    symbolSelected(state, action: PayloadAction<string>) {
      state.selectedSymbol = action.payload;
    },
  },
});

export const { ticksReceived, historySampled, symbolSelected } = marketSlice.actions;
export default marketSlice.reducer;

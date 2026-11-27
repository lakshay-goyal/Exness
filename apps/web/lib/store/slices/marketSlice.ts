import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { marketSymbolMapper } from '@repo/trading-core';
import type { CryptoAsset, PriceHistory } from '@/components/dashboard/types';
import { sessionReset } from '../actions';

/** A single top-of-book update coming off the Binance bookTicker stream. */
export type MarketTick = {
  symbol: string;
  price: number;
  bid: number;
  ask: number;
  /** Local receive time (ms). */
  at: number;
};

const MAX_SAMPLES = 80;
const DEFAULT_SYMBOL = 'BTC_USDC_PERP';

type MarketState = {
  /** Live quotes keyed by stream symbol. Only entries that changed get a new reference. */
  assets: Record<string, CryptoAsset>;
  selectedSymbol: string | null;
  /** Sparkline samples + first-seen price per symbol, sampled on a fixed cadence. */
  history: PriceHistory;
  lastUpdate: number | null;
};

const initialState: MarketState = {
  assets: {},
  selectedSymbol: null,
  history: {},
  lastUpdate: null,
};

const marketSlice = createSlice({
  name: 'market',
  initialState,
  reducers: {
    /**
     * Applies a batch of ticks (already coalesced to the latest tick per symbol)
     * in one state update, so a burst of socket messages costs one render.
     */
    ticksReceived(state, action: PayloadAction<MarketTick[]>) {
      for (const tick of action.payload) {
        const prev = state.assets[tick.symbol];
        if (prev) {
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
        if (!state.lastUpdate || tick.at > state.lastUpdate) state.lastUpdate = tick.at;
      }

      if (!state.selectedSymbol) {
        const symbols = Object.keys(state.assets).sort();
        state.selectedSymbol = state.assets[DEFAULT_SYMBOL] ? DEFAULT_SYMBOL : (symbols[0] ?? null);
      }
    },
    /** Appends the current price of every market to its sparkline. */
    historySampled(state) {
      for (const [symbol, asset] of Object.entries(state.assets)) {
        if (!Number.isFinite(asset.price) || asset.price <= 0) continue;
        const entry = state.history[symbol];
        if (!entry) {
          state.history[symbol] = { open: asset.price, samples: [asset.price] };
          continue;
        }
        entry.samples.push(asset.price);
        if (entry.samples.length > MAX_SAMPLES)
          entry.samples.splice(0, entry.samples.length - MAX_SAMPLES);
      }
    },
    symbolSelected(state, action: PayloadAction<string>) {
      state.selectedSymbol = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(sessionReset, () => initialState);
  },
});

export const { ticksReceived, historySampled, symbolSelected } = marketSlice.actions;
export default marketSlice.reducer;

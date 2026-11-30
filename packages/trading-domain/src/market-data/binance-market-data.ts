import type { ParsedLivePrice } from '@repo/shared-contracts/trading-domain/market-data/binance-market-data';
import { BINANCE_CONFIG } from '@repo/utils/constants';

import { marketSymbolMapper } from './market-symbol-mapping';

const BINANCE_SPOT_WS_BASE = BINANCE_CONFIG.SPOT_WS_BASE;
const SUPPORTED_BINANCE_SYMBOLS = BINANCE_CONFIG.SYMBOLS;

export const getBinanceCombinedBookTickerUrl = (): string => {
  const streams = SUPPORTED_BINANCE_SYMBOLS.map((symbol) => `${symbol}@bookTicker`).join('/');
  return `${BINANCE_SPOT_WS_BASE}/stream?streams=${streams}`;
};

const binanceSymbolToAppAsset = (symbol: string): string =>
  marketSymbolMapper.getCanonicalLiveAssetSymbol(symbol);

export const parseBinanceBookTickerMessage = (raw: unknown): ParsedLivePrice | null => {
  if (!raw || typeof raw !== 'object') return null;

  const message = raw as { stream?: string; data?: Record<string, unknown> };
  const eventData = message.data ?? (raw as Record<string, unknown>);

  const symbol = typeof eventData.s === 'string' ? eventData.s.toUpperCase() : '';
  if (!symbol) return null;

  const bid = Number(eventData.b);
  const ask = Number(eventData.a);
  if (![bid, ask].every(Number.isFinite) || bid <= 0 || ask <= 0) return null;

  const price = (bid + ask) / 2;

  return {
    asset: binanceSymbolToAppAsset(symbol),
    symbol,
    bid,
    ask,
    price,
  };
};

export type { ParsedLivePrice } from '@repo/shared-contracts/trading-domain/market-data/binance-market-data';

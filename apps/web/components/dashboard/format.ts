import { marketSymbolMapper, priceNormalizer } from '@repo/trading-core';
import axios from 'axios';
import type { CryptoAsset, OpenOrder } from './types';

export const formatCurrency = (value?: number | null, digits = 2): string => {
  if (value === null || value === undefined || Number.isNaN(value)) return '--';

  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value);
};

export const formatCompactCurrency = (value?: number | null): string => {
  if (value === null || value === undefined || Number.isNaN(value)) return '--';
  if (Math.abs(value) < 10_000) return formatCurrency(value, Math.abs(value) < 100 ? 2 : 0);
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(value);
};

export const formatNumber = (value?: number | null, digits = 2): string => {
  if (value === null || value === undefined || Number.isNaN(value)) return '--';
  return value.toLocaleString('en-US', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
};

export const formatPercent = (value?: number | null, digits = 2): string => {
  if (value === null || value === undefined || Number.isNaN(value)) return '--';
  return `${formatNumber(value, digits)}%`;
};

export const formatSignedPercent = (value?: number | null, digits = 2): string => {
  if (value === null || value === undefined || !Number.isFinite(value)) return '--';
  return `${value >= 0 ? '+' : ''}${formatNumber(value, digits)}%`;
};

export const formatSignedCurrency = (value?: number | null, digits = 2): string => {
  if (value === null || value === undefined || Number.isNaN(value)) return '--';
  return `${value >= 0 ? '+' : ''}${formatCurrency(value, digits)}`;
};

export const formatDateTime = (value?: string | Date | null): string => {
  if (!value) return '--';
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return '--';
  return date.toLocaleString();
};

export const formatShortDateTime = (value?: string | Date | null): string => {
  if (!value) return '--';
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return '--';
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
};

export const formatCloseReason = (value?: string | null): string => {
  if (!value) return 'Manual';
  return value
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
};

export const normalizeMarketPrice = (value?: number | string | null) =>
  priceNormalizer.normalizeStreamPriceValue(value);

export const marketPriceDigits = (value?: number | null): number => {
  if (value === null || value === undefined || Number.isNaN(value)) return 2;
  if (Math.abs(value) < 1) return 5;
  if (Math.abs(value) < 100) return 3;
  return 2;
};

export const formatMarketPrice = (value?: number | null): string => {
  if (value === null || value === undefined) return '--';
  const normalizedValue = normalizeMarketPrice(value);
  return formatNumber(normalizedValue, marketPriceDigits(normalizedValue));
};

export const getLiveAssetCandidates = (symbol: string): string[] =>
  marketSymbolMapper.getLiveAssetCandidates(symbol);

export const getMarketCode = (symbol: string): string => marketSymbolMapper.getMarketCode(symbol);

export const findLiveAssetForOrder = (
  order: OpenOrder,
  liveData: Record<string, CryptoAsset>,
): CryptoAsset | undefined => {
  const candidates = getLiveAssetCandidates(order.symbol);
  return candidates.map((candidate) => liveData[candidate]).find(Boolean);
};

export const getOrderPnl = (order: OpenOrder, currentPrice: number): number => {
  return order.type === 'Buy'
    ? (currentPrice - order.openPrice) * order.volume
    : (order.openPrice - currentPrice) * order.volume;
};

export const getOrderMargin = (order: { volume: number; openPrice: number; leverage: number }) => {
  const leverage = order.leverage > 0 ? order.leverage : 100;
  return (order.volume * order.openPrice) / leverage;
};

export const isCanceledRequest = (error: unknown): boolean => {
  return (
    axios.isCancel(error) ||
    (error instanceof Error &&
      (error.name === 'CanceledError' || error.message.includes('canceled')))
  );
};

/** "jane.doe@x.com" → "Jane" */
export const displayNameFromEmail = (email?: string | null): string => {
  if (!email) return 'Trader';
  const local = email.split('@')[0] ?? '';
  const first = local.split(/[._\-+0-9]/).find((part) => part.length > 0) ?? local;
  if (!first) return 'Trader';
  return first.charAt(0).toUpperCase() + first.slice(1).toLowerCase();
};

export const initialsFromEmail = (email?: string | null): string => {
  if (!email) return 'TR';
  const local = email.split('@')[0] ?? '';
  const parts = local.split(/[._\-+]/).filter(Boolean);
  const a = parts[0]?.charAt(0) ?? 'T';
  const b = parts[1]?.charAt(0) ?? parts[0]?.charAt(1) ?? '';
  return `${a}${b}`.toUpperCase();
};

export const cx = (...classes: Array<string | false | null | undefined>): string =>
  classes.filter(Boolean).join(' ');

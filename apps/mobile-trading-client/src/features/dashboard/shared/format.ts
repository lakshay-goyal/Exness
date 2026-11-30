import { marketSymbolMapper } from '@repo/trading-domain';

import type { CandleInterval } from '@/features/trading/services/trading-api';

export const getMarketCode = (symbol: string) => marketSymbolMapper.getMarketCode(symbol);

export const getMarketName = (symbol: string) => marketSymbolMapper.getMarketName(symbol);

export const formatCurrency = (value?: number | null, digits = 2) => {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return '--';
  }

  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value);
};

export const getPriceDigits = (value: number) => {
  if (value >= 100) return 2;
  if (value >= 1) return 4;
  return 6;
};

export const formatSignedCurrency = (value: number) => {
  const formatted = formatCurrency(Math.abs(value));
  if (value > 0) return `+${formatted}`;
  if (value < 0) return `-${formatted}`;
  return formatted;
};

export const formatPercent = (value: number) => {
  const formatted = Math.abs(value).toLocaleString('en-US', {
    maximumFractionDigits: 2,
    minimumFractionDigits: 2,
  });

  if (value > 0) return `+${formatted}%`;
  if (value < 0) return `-${formatted}%`;
  return '0.00%';
};

export const formatDate = (value?: string) => {
  if (!value) return 'Unavailable';
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return 'Unavailable';
  }

  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
};

export const formatDateTime = (value?: string) => {
  if (!value) return 'Unavailable';
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return 'Unavailable';
  }

  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
};

export const formatChartDate = (value: string, interval: CandleInterval) => {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return '';
  }

  if (interval === '1d') {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
    }).format(date);
  }

  return new Intl.DateTimeFormat('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date);
};

export const formatCloseReason = (value?: string | null) => {
  if (!value) return 'Manual';

  return value
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
};

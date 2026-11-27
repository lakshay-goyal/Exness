import axios from 'axios';
import type { BackendClosedTrade, BackendOpenTrade } from '@repo/types';
import { backendRequestHeaders, getBackendUrl } from '@/lib/backend-api';
import { normalizeMarketPrice } from '@/components/dashboard/format';
import type { CloseOrder, OpenOrder } from '@/components/dashboard/types';

const authHeaders = (token: string) => ({
  ...backendRequestHeaders,
  Authorization: `Bearer ${token}`,
});

type TradePayload = {
  success?: boolean;
  data?: { message?: unknown };
  message?: unknown;
};

// eslint-disable-next-line @typescript-eslint/no-unnecessary-type-parameters -- caller picks the payload shape
const getTradePayloadMessage = <T>(body: TradePayload | undefined): T | undefined => {
  const nested = body?.data?.message;
  if (nested !== undefined) return nested as T;
  const topLevel = body?.message;
  if (topLevel !== undefined && topLevel !== 'Success') return topLevel as T;
  return undefined;
};

const toOpenOrder = (orderData: BackendOpenTrade): OpenOrder => {
  const openPrice = normalizeMarketPrice(orderData.openPrice) ?? 0;
  const currentPrice = normalizeMarketPrice(orderData.currentPrice) ?? openPrice;
  const isBuy = orderData.type === 'buy';
  return {
    id: orderData.orderId,
    symbol: orderData.symbol.toUpperCase(),
    type: isBuy ? 'Buy' : 'Sell',
    volume: orderData.quantity,
    leverage: Number(orderData.leverage) || 100,
    openPrice,
    currentPrice,
    openTime: orderData.openTime ?? '',
    takeProfit: normalizeMarketPrice(orderData.takeProfit),
    stopLoss: normalizeMarketPrice(orderData.stopLoss),
    slippage: orderData.slippage ?? orderData.stippage ?? null,
    pnl: isBuy
      ? (currentPrice - openPrice) * orderData.quantity
      : (openPrice - currentPrice) * orderData.quantity,
    status: 'open',
  };
};

const toCloseOrder = (orderData: BackendClosedTrade): CloseOrder => ({
  id: orderData.orderId,
  symbol: orderData.symbol.toUpperCase(),
  type: orderData.type === 'buy' ? 'Buy' : 'Sell',
  volume: orderData.quantity,
  leverage: Number(orderData.leverage) || 100,
  openPrice: normalizeMarketPrice(orderData.openPrice) ?? 0,
  closePrice: normalizeMarketPrice(orderData.closePrice) ?? 0,
  openTime: orderData.openTime ?? '',
  closeTime: orderData.closeTime ?? '',
  takeProfit: normalizeMarketPrice(orderData.takeProfit),
  stopLoss: normalizeMarketPrice(orderData.stopLoss),
  slippage: orderData.slippage ?? orderData.stippage ?? null,
  pnl: orderData.profitLoss || 0,
  closeReason: orderData.closeReason || 'manual',
  status: 'closed',
});

export async function requestOpenOrders(token: string, signal?: AbortSignal): Promise<OpenOrder[]> {
  const response = await axios.get<TradePayload>(`${getBackendUrl()}/api/v1/trade/open/`, {
    headers: authHeaders(token),
    signal,
    timeout: 10000,
  });
  const message = getTradePayloadMessage<string | BackendOpenTrade[]>(response.data);
  if (!message) return [];
  const parsed =
    typeof message === 'string' ? (JSON.parse(message) as BackendOpenTrade[]) : message;
  return Array.isArray(parsed) ? parsed.map(toOpenOrder) : [];
}

export async function requestClosedOrders(
  token: string,
  signal?: AbortSignal,
): Promise<CloseOrder[]> {
  const response = await axios.get<TradePayload>(`${getBackendUrl()}/api/v1/trade/close`, {
    headers: authHeaders(token),
    signal,
    timeout: 10000,
  });
  const closed = getTradePayloadMessage<BackendClosedTrade[]>(response.data);
  return Array.isArray(closed) ? closed.map(toCloseOrder) : [];
}

export async function requestBalance(token: string, signal?: AbortSignal): Promise<number | null> {
  const response = await axios.get(`${getBackendUrl()}/api/v1/balance`, {
    headers: authHeaders(token),
    signal,
    timeout: 35000,
  });
  if (response.data?.data?.status === 'success') return Number(response.data.data.message);
  if (response.data?.status === 'success') return Number(response.data.message);
  throw new Error(response.data?.message || 'Balance is unavailable');
}

export type CreateOrderBody = {
  symbol: string;
  type: 'buy' | 'sell';
  quantity: number;
  leverage: number;
  bid: number;
  ask: number;
  slippage?: number;
  takeProfit?: number;
  stopLoss?: number;
};

export async function requestCreateOrder(token: string, body: CreateOrderBody): Promise<boolean> {
  const response = await axios.post(`${getBackendUrl()}/api/v1/trade/create`, body, {
    headers: authHeaders(token),
  });
  return Boolean(response.data?.success || response.data?.data?.orderId || response.data?.message);
}

export async function requestCloseOrder(token: string, orderId: string): Promise<boolean> {
  const response = await axios.post(
    `${getBackendUrl()}/api/v1/trade/close`,
    { orderId },
    { headers: authHeaders(token) },
  );
  return Boolean(response.data?.message);
}

export const errorMessage = (error: unknown, fallback: string): string => {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as { message?: unknown; error?: unknown } | undefined;
    const message = data?.message ?? data?.error;
    if (typeof message === 'string' && message) return message;
  }
  return fallback;
};

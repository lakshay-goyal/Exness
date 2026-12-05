import type {
  BackendClosedTrade,
  BackendOpenTrade,
  Candle,
  CandleInterval,
  CreateTradePayload,
} from '@repo/shared-contracts';
import type {
  Envelope,
  VerifyResult,
} from '@repo/shared-contracts/web-trading-client/lib/store/api';
import type { TradingApiGateway } from '@repo/trading-client-state';
import axios from 'axios';
import type { CandlestickData, UTCTimestamp } from 'lightweight-charts';

import { backendRequestHeaders, getBackendUrl } from '@/lib/backend-api';

/**
 * Every web call to the backend lives here. Components and slices never call
 * axios directly: trading state goes through `webTradingGateway` (the
 * `@repo/trading-client-state` thunks' only backend port), auth and candles through the
 * request functions below.
 */

const authHeaders = (token: string | null) => ({
  ...backendRequestHeaders,
  ...(token ? { Authorization: `Bearer ${token}` } : {}),
});

const requireToken = (token: string | null): string => {
  if (!token) throw new Error('You need to sign in.');
  return token;
};

const payloadOf = <T>(body: Envelope<T> | T | undefined): T | undefined => {
  if (body && typeof body === 'object' && 'data' in body && 'success' in body) {
    return body.data;
  }
  return body as T | undefined;
};

const parseTradeList = <T>(message: unknown): T[] => {
  const parsed =
    typeof message === 'string' && message ? (JSON.parse(message) as unknown) : message;
  return Array.isArray(parsed) ? (parsed as T[]) : [];
};

/* ------------------------------------------------------------ trading */

/** Order create/close wait on the engine (10s RPC timeout) and Convex; give up well after that. */
const MUTATION_TIMEOUT_MS = 20000;
/** Auth calls that a page waits on. */
const AUTH_TIMEOUT_MS = 15000;

export const webTradingGateway: TradingApiGateway = {
  async fetchBalance({ token, signal }) {
    const response = await axios.get<Envelope<{ status?: string; message?: unknown }>>(
      `${getBackendUrl()}/api/v1/balance`,
      { headers: authHeaders(requireToken(token)), signal, timeout: 35000 },
    );
    const payload = payloadOf(response.data);
    const balance = Number(payload?.message);
    if (payload?.status !== 'success' || !Number.isFinite(balance)) {
      throw new Error('Balance is unavailable');
    }
    return balance;
  },

  async fetchOpenTrades({ token, signal }) {
    const response = await axios.get<Envelope<{ message?: unknown }>>(
      `${getBackendUrl()}/api/v1/trade/open`,
      { headers: authHeaders(requireToken(token)), signal, timeout: 10000 },
    );
    return parseTradeList<BackendOpenTrade>(payloadOf(response.data)?.message);
  },

  async fetchClosedTrades({ token, signal }) {
    const response = await axios.get<Envelope<{ message?: unknown }>>(
      `${getBackendUrl()}/api/v1/trade/close`,
      { headers: authHeaders(requireToken(token)), signal, timeout: 10000 },
    );
    return parseTradeList<BackendClosedTrade>(payloadOf(response.data)?.message);
  },

  async createTrade(payload: CreateTradePayload, { token }) {
    const response = await axios.post<Envelope<{ orderId?: string }>>(
      `${getBackendUrl()}/api/v1/trade/create`,
      payload,
      { headers: authHeaders(requireToken(token)), timeout: MUTATION_TIMEOUT_MS },
    );
    return { orderId: payloadOf(response.data)?.orderId };
  },

  async closeTrade(orderId, { token }) {
    await axios.post(
      `${getBackendUrl()}/api/v1/trade/close`,
      { orderId },
      { headers: authHeaders(requireToken(token)), timeout: MUTATION_TIMEOUT_MS },
    );
  },
};

/* ------------------------------------------------------------- candles */

const toChartCandle = (candle: Candle): CandlestickData => ({
  open: Number(candle.open),
  high: Number(candle.high),
  low: Number(candle.low),
  close: Number(candle.close),
  time: Math.floor(new Date(candle.time).getTime() / 1000) as UTCTimestamp,
});

/** Candle history for the chart. Throws when the response has no candle array. */
export async function requestCandles(
  symbol: string,
  interval: CandleInterval,
  signal?: AbortSignal,
): Promise<CandlestickData[]> {
  const response = await axios.get<Envelope<Candle[] | { data?: Candle[] }>>(
    `${getBackendUrl()}/api/v1/candles`,
    { params: { symbol, interval }, headers: backendRequestHeaders, timeout: 10000, signal },
  );
  const payload = payloadOf(response.data);
  const candles = Array.isArray(payload) ? payload : payload?.data;
  if (!Array.isArray(candles)) throw new Error('Candle response did not include a data array');
  return candles.map(toChartCandle);
}

/* ---------------------------------------------------------------- auth */

/** Sends the magic sign-in link. */
export async function requestLoginLink(email: string): Promise<void> {
  await axios.post(
    `${getBackendUrl()}/api/v1/auth/login`,
    { email },
    { headers: backendRequestHeaders, timeout: AUTH_TIMEOUT_MS },
  );
}

/**
 * Asks the backend whether the token's user exists. 401/403 mean the token is
 * bad; 404 means the user row is not created yet (retry); anything else is a
 * transient error that must not log the user out.
 */
export async function requestVerifyUser(token: string): Promise<VerifyResult> {
  try {
    const response = await axios.post<Envelope<{ exists?: boolean; userId?: string }>>(
      `${getBackendUrl()}/api/v1/auth/verify-user`,
      {},
      { headers: authHeaders(token), timeout: AUTH_TIMEOUT_MS },
    );
    const payload = payloadOf(response.data);
    return { status: 'valid', userId: payload?.userId };
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const status = error.response?.status;
      if (status === 401 || status === 403) return { status: 'invalid' };
      if (status === 404) return { status: 'not-ready' };
    }
    console.error('Error verifying token:', error);
    return { status: 'error' };
  }
}

/** Creates the user row on first sign-in. Failure is logged, not fatal. */
export async function requestEnsureUser(token: string): Promise<void> {
  try {
    await axios.post(
      `${getBackendUrl()}/api/v1/auth/ensure-user`,
      {},
      { headers: authHeaders(token), timeout: AUTH_TIMEOUT_MS },
    );
  } catch (error) {
    console.error('Error ensuring user:', error);
  }
}

export type { VerifyResult } from '@repo/shared-contracts/web-trading-client/lib/store/api';

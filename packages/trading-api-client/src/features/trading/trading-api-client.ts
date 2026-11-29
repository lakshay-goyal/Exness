import type {
  BackendClosedTrade,
  BackendOpenTrade,
  BalanceResponse,
  Candle,
  CandleInterval,
  CandlesResponse,
  ClosedOrdersResponse,
  CloseTradeResponse,
  CreateTradePayload,
  CreateTradeResponse,
  OpenOrdersResponse,
  TradingProfileData,
} from '@repo/shared-contracts';
import type {
  ErrorResponse,
  TradingApiClientOptions,
} from '@repo/shared-contracts/trading-api-client/features/trading/trading-api-client';

import { parseArrayResponsePayload } from '../../shared/parsing/parse-array-response-payload';

/**
 * The backend wraps every success as `{ success: true, data, message }`
 * (`apps/trading-api/src/http/api-response-writer.ts`). Callers read the payload, so
 * the envelope is removed here; an unwrapped body passes through unchanged.
 */
const CONTENT_TYPE = 'content-type';

const unwrapEnvelope = (body: unknown): unknown => {
  if (body !== null && typeof body === 'object' && 'success' in body && 'data' in body) {
    return (body as { data: unknown }).data;
  }
  return body;
};

/** HTTP client for trading operations. Resolves access tokens per request, unwraps API envelopes, and propagates request errors. */
export class TradingApiClient {
  private readonly fetcher: typeof fetch;

  constructor(private readonly options: TradingApiClientOptions) {
    this.fetcher = options.fetcher ?? fetch;
  }

  async fetchTradingProfileData(): Promise<TradingProfileData> {
    const [balance, openTrades, closedTrades] = await Promise.all([
      this.fetchBalance(),
      this.fetchOpenTrades(),
      this.fetchClosedTrades(),
    ]);
    return { balance, openTrades, closedTrades };
  }

  /** Cash available after open-position margin is reserved. Throws when the backend sends no number. */
  async fetchBalance(signal?: AbortSignal): Promise<number> {
    const token = await this.getAccessToken();
    const response = await this.authenticatedRequest<BalanceResponse>(
      '/api/v1/balance',
      token,
      signal,
    );
    const balance = Number(response.message);
    if (response.message === undefined || !Number.isFinite(balance)) {
      throw new Error('Balance is unavailable');
    }
    return balance;
  }

  async fetchOpenTrades(signal?: AbortSignal): Promise<BackendOpenTrade[]> {
    const token = await this.getAccessToken();
    const response = await this.authenticatedRequest<OpenOrdersResponse>(
      '/api/v1/trade/open',
      token,
      signal,
    );
    return parseArrayResponsePayload<BackendOpenTrade>(response.message);
  }

  async fetchClosedTrades(signal?: AbortSignal): Promise<BackendClosedTrade[]> {
    const token = await this.getAccessToken();
    const response = await this.authenticatedRequest<ClosedOrdersResponse>(
      '/api/v1/trade/close',
      token,
      signal,
    );
    return parseArrayResponsePayload<BackendClosedTrade>(response.message);
  }

  async createTrade(payload: CreateTradePayload): Promise<CreateTradeResponse> {
    const token = await this.getAccessToken();
    return this.mutate<CreateTradeResponse>('/api/v1/trade/create', token, payload);
  }

  async closeTrade(orderId: string): Promise<CloseTradeResponse> {
    const token = await this.getAccessToken();
    return this.mutate<CloseTradeResponse>('/api/v1/trade/close', token, {
      orderId,
    });
  }

  async fetchCandles(symbol: string, interval: CandleInterval): Promise<Candle[]> {
    const response = await this.publicRequest<CandlesResponse>(
      `/api/v1/candles?symbol=${encodeURIComponent(symbol)}&interval=${encodeURIComponent(interval)}`,
    );

    return Array.isArray(response.data) ? response.data : [];
  }

  private async getAccessToken(): Promise<string> {
    const { accessToken } = this.options;
    const token = typeof accessToken === 'function' ? await accessToken() : accessToken;

    if (token === null || token === undefined || token === '') {
      throw new Error('No active access token');
    }

    return token;
  }

  private async authenticatedRequest<T>(
    path: string,
    token: string,
    signal?: AbortSignal,
  ): Promise<T> {
    return this.request<T>(path, {
      headers: {
        authorization: `Bearer ${token}`,
      },
      signal,
    });
  }

  private async publicRequest<T>(path: string): Promise<T> {
    return this.request<T>(path);
  }

  private async mutate<T>(path: string, token: string, body: unknown): Promise<T> {
    return this.request<T>(path, {
      method: 'POST',
      headers: {
        authorization: `Bearer ${token}`,
        [CONTENT_TYPE]: 'application/json',
      },
      body: JSON.stringify(body),
    });
  }

  private async request<T>(path: string, init: RequestInit = {}): Promise<T> {
    const headersInit: Record<string, string> = {};

    const { headers: optionsHeaders } = this.options;
    if (optionsHeaders !== undefined && typeof optionsHeaders === 'object') {
      if (Symbol.iterator in optionsHeaders) {
        // Headers is iterable
        for (const [key, value] of optionsHeaders as Iterable<[string, string]>) {
          headersInit[key] = value;
        }
      } else {
        // Plain object
        Object.assign(headersInit, optionsHeaders);
      }
    }

    const { headers: initHeaders } = init;
    if (initHeaders !== undefined && typeof initHeaders === 'object') {
      if (Symbol.iterator in initHeaders) {
        for (const [key, value] of initHeaders as Iterable<[string, string]>) {
          headersInit[key] = value;
        }
      } else {
        Object.assign(headersInit, initHeaders);
      }
    }

    const response = await this.fetcher(`${this.options.baseUrl}${path}`, {
      ...init,
      headers: headersInit,
    });

    if (!response.ok) {
      const body = (await response.json().catch(() => null)) as ErrorResponse | null;
      const message = body?.message ?? body?.error ?? `Backend request failed: ${path}`;
      throw new Error(message);
    }

    return unwrapEnvelope((await response.json()) as unknown) as T;
  }
}

export type {
  AccessTokenProvider,
  TradingApiClientOptions,
} from '@repo/shared-contracts/trading-api-client/features/trading/trading-api-client';

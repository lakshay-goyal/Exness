export type AccessTokenProvider = () => string | null | Promise<string | null>;

export interface TradingApiClientOptions {
  baseUrl: string;
  accessToken?: string | AccessTokenProvider;
  fetcher?: typeof fetch;
  headers?: HeadersInit;
}

export interface ErrorResponse {
  message?: string;
  error?: string;
}

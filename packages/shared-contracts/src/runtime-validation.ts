// Parsed request and external API contracts. Schemas are checked against these in @repo/runtime-validation.

export type BinanceKlineItem = [
  number,
  string,
  string,
  string,
  string,
  string,
  number,
  string,
  number,
  string,
  string,
  ...unknown[],
];

export interface RefreshMobileTokenInput {
  refreshToken: string;
}

export interface SetMobilePinInput {
  pin: string;
}

export interface LoginInput {
  email: string;
}

export interface VerifyEmailLinkInput {
  token: string;
}

export interface AccessTokenPayload {
  [x: string]: unknown;
  userId: string;
  email: string;
  exp: number;
  type: 'access';
  firstName?: string | undefined;
  lastName?: string | undefined;
}

export interface RefreshTokenPayload {
  [x: string]: unknown;
  userId: string;
  email: string;
  exp: number;
  type: 'refresh';
}

export interface LoginLinkTokenPayload {
  [x: string]: unknown;
  userId: string;
  email: string;
  exp: number;
  type: 'login_link';
}

export interface GetCandlesQueryInput {
  symbol: string;
  interval: '1m' | '5m' | '15m' | '30m' | '1h' | '4h' | '1d';
  limit?: number | undefined;
  startTime?: number | undefined;
  endTime?: number | undefined;
}

export interface RefreshAggregatesInput {
  force: boolean;
  symbol?: string | undefined;
  interval?: '1m' | '5m' | '15m' | '30m' | '1h' | '4h' | '1d' | undefined;
}

export interface CreateOrderInput {
  symbol: string;
  type: 'buy' | 'sell';
  quantity: number;
  leverage: number;
  bid: number;
  ask: number;
  slippage?: number | undefined;
  takeProfit?: number | undefined;
  stopLoss?: number | undefined;
}

export interface CloseOrderInput {
  orderId: string;
}

export interface GetOrdersQueryInput {
  limit?: number | undefined;
  offset?: number | undefined;
}

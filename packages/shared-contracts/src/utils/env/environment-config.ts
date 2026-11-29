export interface Env {
  PORT: number;
  ENGINE_PORT: number;
  ENGINE_URL: string;
  FRONTEND_URL: string;
  BACKEND_URL: string;
  API_BASE_URL: string;
  NODE_ENV: string;
  REDIS_URL?: string | undefined;
  CONVEX_URL?: string | undefined;
  CONVEX_SERVER_SECRET?: string | undefined;
  JWT_SECRET?: string | undefined;
  USER_EMAIL?: string | undefined;
  USER_PASSWORD?: string | undefined;
  BETTER_AUTH_SECRET?: string | undefined;
  GOOGLE_CLIENT_ID?: string | undefined;
  GOOGLE_CLIENT_SECRET?: string | undefined;
}

export type RequiredKey = 'REDIS_URL' | 'CONVEX_URL' | 'CONVEX_SERVER_SECRET' | 'JWT_SECRET';

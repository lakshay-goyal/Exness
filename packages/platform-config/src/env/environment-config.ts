import { envSchema } from '@repo/runtime-validation/env';
import type {
  Env,
  RequiredKey,
} from '@repo/shared-contracts/platform-config/env/environment-config';

let parsed: Env | undefined = undefined;

// Parsed lazily: on Workers, process.env is populated from bindings before any
// request, and parsing at first access keeps module evaluation side-effect free.
const env = (): Env => {
  parsed ??= envSchema.parse(process.env);
  return parsed;
};

/** Reads a validated environment setting, throwing if a required value is absent. */
export const requireEnv = (key: RequiredKey): string => {
  const value = env()[key];
  if (value === undefined) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
};

const config = {
  get REDIS_URL(): string {
    return requireEnv('REDIS_URL');
  },
  get CONVEX_URL(): string {
    return requireEnv('CONVEX_URL');
  },
  get JWT_SECRET(): string {
    return requireEnv('JWT_SECRET');
  },
  get PORT(): number {
    return env().PORT;
  },
  get ENGINE_PORT(): number {
    return env().ENGINE_PORT;
  },
  get ENGINE_URL(): string {
    return env().ENGINE_URL;
  },
  get FRONTEND_URL(): string {
    return env().FRONTEND_URL;
  },
  get BACKEND_URL(): string {
    return env().BACKEND_URL;
  },
  get NODE_ENV(): string {
    return env().NODE_ENV;
  },
  get USER_EMAIL(): string | undefined {
    return env().USER_EMAIL;
  },
  get USER_PASSWORD(): string | undefined {
    return env().USER_PASSWORD;
  },
  get BETTER_AUTH_SECRET(): string | undefined {
    return env().BETTER_AUTH_SECRET;
  },
  get GOOGLE_CLIENT_ID(): string | undefined {
    return env().GOOGLE_CLIENT_ID;
  },
  get GOOGLE_CLIENT_SECRET(): string | undefined {
    return env().GOOGLE_CLIENT_SECRET;
  },
};

export { config };

import { z } from 'zod';

// Each runtime needs a different subset of variables:
//   backend (Cloudflare Worker) — CONVEX_*, JWT/auth secrets, URLs, SMTP
//   engine + dbstorage (Cloudflare Container) — CONVEX_*, REDIS_URL (Upstash)
// So nothing is required up front; each getter validates on first use and
// fails with a clear message naming the missing variable. Importing @repo/config
// therefore never throws in a process that does not use a given setting.
//
// Locally, Bun auto-loads `.env` from the working directory, and the Docker
// Compose stack injects variables directly — no dotenv/fs here, which keeps
// this module safe to bundle into a Worker (no `__dirname`, no filesystem).

const envSchema = z.object({
  REDIS_URL: z.string().min(1).optional(),
  CONVEX_URL: z.string().min(1).optional(),
  CONVEX_SERVER_SECRET: z.string().min(1).optional(),
  JWT_SECRET: z.string().min(1).optional(),
  PORT: z.coerce.number().int().positive().default(8000),
  ENGINE_PORT: z.coerce.number().int().positive().default(8080),
  ENGINE_URL: z.string().min(1).default('http://localhost:8080'),
  FRONTEND_URL: z.string().min(1).default('http://localhost:3001'),
  BACKEND_URL: z.string().min(1).default('http://localhost:8000'),
  NODE_ENV: z.string().default('development'),
  USER_EMAIL: z.string().optional(),
  USER_PASSWORD: z.string().optional(),
  BETTER_AUTH_SECRET: z.string().optional(),
  GOOGLE_CLIENT_ID: z.string().optional(),
  GOOGLE_CLIENT_SECRET: z.string().optional(),
});

type Env = z.infer<typeof envSchema>;

let parsed: Env | undefined = undefined;

// Parsed lazily: on Workers, process.env is populated from bindings before any
// request, and parsing at first access keeps module evaluation side-effect free.
const env = (): Env => {
  parsed ??= envSchema.parse(process.env);
  return parsed;
};

type RequiredKey = 'REDIS_URL' | 'CONVEX_URL' | 'CONVEX_SERVER_SECRET' | 'JWT_SECRET';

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

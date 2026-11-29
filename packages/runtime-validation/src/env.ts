import type { Env } from '@repo/shared-contracts/platform-config/env/environment-config';
import { z } from 'zod';

export const envSchema = z.object({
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
}) satisfies z.ZodType<Env>;

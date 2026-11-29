import type { Env } from '@repo/shared-contracts/utils/env/environment-config';
import { z } from 'zod';

import { ENV_DEFAULTS } from '../constants/configuration';

export const envSchema = z.object({
  REDIS_URL: z.string().min(1).optional(),
  CONVEX_URL: z.string().min(1).optional(),
  CONVEX_SERVER_SECRET: z.string().min(1).optional(),
  JWT_SECRET: z.string().min(1).optional(),
  PORT: z.coerce.number().int().positive().default(ENV_DEFAULTS.PORT),
  ENGINE_PORT: z.coerce.number().int().positive().default(ENV_DEFAULTS.ENGINE_PORT),
  ENGINE_URL: z.string().min(1).default(ENV_DEFAULTS.ENGINE_URL),
  FRONTEND_URL: z.string().min(1).default(ENV_DEFAULTS.FRONTEND_URL),
  BACKEND_URL: z.string().min(1).default(ENV_DEFAULTS.BACKEND_URL),
  API_BASE_URL: z.string().min(1).default(ENV_DEFAULTS.BACKEND_URL),
  NODE_ENV: z.string().default(ENV_DEFAULTS.NODE_ENV),
  USER_EMAIL: z.string().optional(),
  USER_PASSWORD: z.string().optional(),
  BETTER_AUTH_SECRET: z.string().optional(),
  GOOGLE_CLIENT_ID: z.string().optional(),
  GOOGLE_CLIENT_SECRET: z.string().optional(),
}) satisfies z.ZodType<Env>;

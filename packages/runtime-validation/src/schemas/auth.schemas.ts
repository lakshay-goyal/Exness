import {
  EmailSchema,
  IdSchema,
  PINSchema,
  TokenSchema,
} from '@repo/runtime-validation/schemas/common.schemas';
import { TOKEN_TYPES } from '@repo/shared-contracts/constants';
import type {
  AccessTokenPayload,
  LoginInput,
  LoginLinkTokenPayload,
  RefreshMobileTokenInput,
  RefreshTokenPayload,
  SetMobilePinInput,
  VerifyEmailLinkInput,
} from '@repo/shared-contracts/runtime-validation';
import { z } from 'zod';

/**
 * Authentication-related validation schemas
 * These schemas validate request payloads for auth endpoints
 */

/**
 * Schema for POST /auth/mobile/refresh-token
 * Validates refresh token in request body
 */
export const RefreshMobileTokenSchema = z.object({
  refreshToken: TokenSchema,
}) satisfies z.ZodType<RefreshMobileTokenInput>;

/**
 * Schema for POST /auth/mobile/pin
 * Validates PIN setup for mobile authentication
 */
export const SetMobilePinSchema = z.object({
  pin: PINSchema,
}) satisfies z.ZodType<SetMobilePinInput>;

/**
 * Schema for POST /auth/login
 * Validates login request with email
 */
export const LoginSchema = z.object({
  email: EmailSchema,
}) satisfies z.ZodType<LoginInput>;

/**
 * Schema for GET /auth/verify
 * Validates email verification link query parameters
 */
export const VerifyEmailLinkSchema = z.object({
  token: TokenSchema,
}) satisfies z.ZodType<VerifyEmailLinkInput>;

/**
 * Claims of a signed JWT. jwt.verify only proves the signature (and expiry when
 * `exp` is present); these schemas prove the payload has the shape the code
 * relies on. `exp` is required so a token issued without an expiry is refused.
 */
const JwtClaimsSchema = z.looseObject({
  userId: IdSchema,
  email: z.email(),
  exp: z.number({ error: 'Token has no expiry.' }).int().positive(),
});

/**
 * Access token (login exchange / mobile auth). Refresh and login-link tokens are rejected.
 */
export const AccessTokenPayloadSchema = JwtClaimsSchema.extend({
  type: z.literal(TOKEN_TYPES.ACCESS, { error: 'Invalid token type.' }),
  firstName: z.string().max(100).optional(),
  lastName: z.string().max(100).optional(),
}) satisfies z.ZodType<AccessTokenPayload>;

/**
 * Mobile refresh token. Only a token with type "refresh" is accepted.
 */
export const RefreshTokenPayloadSchema = JwtClaimsSchema.extend({
  type: z.literal(TOKEN_TYPES.REFRESH),
}) satisfies z.ZodType<RefreshTokenPayload>;

/**
 * Token inside the emailed login link. Only usable at GET /auth/verify.
 */
export const LoginLinkTokenPayloadSchema = JwtClaimsSchema.extend({
  type: z.literal(TOKEN_TYPES.LOGIN_LINK),
}) satisfies z.ZodType<LoginLinkTokenPayload>;

// Type exports for use in controllers

export type {
  AccessTokenPayload,
  LoginInput,
  LoginLinkTokenPayload,
  RefreshMobileTokenInput,
  RefreshTokenPayload,
  SetMobilePinInput,
  VerifyEmailLinkInput,
} from '@repo/shared-contracts/runtime-validation';

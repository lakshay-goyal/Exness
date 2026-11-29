import { z } from 'zod';
import { TOKEN_TYPES } from '@repo/config';
import { EmailSchema, TokenSchema, PINSchema, IdSchema } from './common.schemas.js';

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
});

/**
 * Schema for POST /auth/mobile/pin
 * Validates PIN setup for mobile authentication
 */
export const SetMobilePinSchema = z.object({
  pin: PINSchema,
});

/**
 * Schema for POST /auth/login
 * Validates login request with email
 */
export const LoginSchema = z.object({
  email: EmailSchema,
});

/**
 * Schema for GET /auth/verify
 * Validates email verification link query parameters
 */
export const VerifyEmailLinkSchema = z.object({
  token: TokenSchema,
});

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
});

/**
 * Mobile refresh token. Only a token with type "refresh" is accepted.
 */
export const RefreshTokenPayloadSchema = JwtClaimsSchema.extend({
  type: z.literal(TOKEN_TYPES.REFRESH),
});

/**
 * Token inside the emailed login link. Only usable at GET /auth/verify.
 */
export const LoginLinkTokenPayloadSchema = JwtClaimsSchema.extend({
  type: z.literal(TOKEN_TYPES.LOGIN_LINK),
});

// Type exports for use in controllers
export type RefreshMobileTokenInput = z.infer<typeof RefreshMobileTokenSchema>;
export type SetMobilePinInput = z.infer<typeof SetMobilePinSchema>;
export type LoginInput = z.infer<typeof LoginSchema>;
export type VerifyEmailLinkInput = z.infer<typeof VerifyEmailLinkSchema>;
export type AccessTokenPayload = z.infer<typeof AccessTokenPayloadSchema>;
export type RefreshTokenPayload = z.infer<typeof RefreshTokenPayloadSchema>;
export type LoginLinkTokenPayload = z.infer<typeof LoginLinkTokenPayloadSchema>;

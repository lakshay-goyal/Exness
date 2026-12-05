import { validateBody, validateHeaders, validateQuery } from '@repo/runtime-validation/middleware';
import {
  LoginSchema,
  RefreshMobileTokenSchema,
  SetMobilePinSchema,
  VerifyEmailLinkSchema,
} from '@repo/runtime-validation/schemas/auth.schemas';
import { BearerAuthHeaderSchema } from '@repo/runtime-validation/schemas/common.schemas';
import { LOGIN_RATE_LIMIT } from '@repo/utils/constants';
import express from 'express';

import {
  bodyEmailOf,
  clientAddressOf,
  createFixedWindowRateLimiter,
} from '../../middleware/fixed-window-rate-limit.js';
import { authController } from './controllers/auth.controller.js';

const authRouter = express.Router();

// /login is unauthenticated and sends an email, so it is limited per client
// address (before validation) and per recipient address (after it).
const limitLoginPerClient = createFixedWindowRateLimiter({
  windowMs: LOGIN_RATE_LIMIT.WINDOW_MS,
  max: LOGIN_RATE_LIMIT.MAX_PER_CLIENT,
  keyOf: clientAddressOf,
});
const limitLoginPerEmail = createFixedWindowRateLimiter({
  windowMs: LOGIN_RATE_LIMIT.WINDOW_MS,
  max: LOGIN_RATE_LIMIT.MAX_PER_EMAIL,
  keyOf: bodyEmailOf,
  message: 'Too many sign-in links requested for this email. Please try again later.',
});

authRouter.get('/mobile/session-token', authController.getMobileSessionToken);

authRouter.post(
  '/mobile/refresh-token',
  validateBody(RefreshMobileTokenSchema),
  authController.refreshMobileToken,
);

authRouter.post('/mobile/pin', validateBody(SetMobilePinSchema), authController.setMobilePin);

authRouter.post(
  '/login',
  limitLoginPerClient,
  validateBody(LoginSchema),
  limitLoginPerEmail,
  authController.login,
);

authRouter.get('/verify', validateQuery(VerifyEmailLinkSchema), authController.verifyEmailLink);

authRouter.post('/verify-user', validateHeaders(BearerAuthHeaderSchema), authController.verifyUser);

authRouter.post('/ensure-user', validateHeaders(BearerAuthHeaderSchema), authController.ensureUser);

export default authRouter;

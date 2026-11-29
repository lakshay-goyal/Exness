import { validateBody, validateHeaders, validateQuery } from '@repo/runtime-validation/middleware';
import {
  LoginSchema,
  RefreshMobileTokenSchema,
  SetMobilePinSchema,
  VerifyEmailLinkSchema,
} from '@repo/runtime-validation/schemas/auth.schemas';
import { BearerAuthHeaderSchema } from '@repo/runtime-validation/schemas/common.schemas';
import express from 'express';

import { authController } from '../features/auth/controllers/auth.controller.js';

const authRouter = express.Router();

authRouter.get('/mobile/session-token', authController.getMobileSessionToken);

authRouter.post(
  '/mobile/refresh-token',
  validateBody(RefreshMobileTokenSchema),
  authController.refreshMobileToken,
);

authRouter.post('/mobile/pin', validateBody(SetMobilePinSchema), authController.setMobilePin);

authRouter.post('/login', validateBody(LoginSchema), authController.login);

authRouter.get('/verify', validateQuery(VerifyEmailLinkSchema), authController.verifyEmailLink);

authRouter.post('/verify-user', validateHeaders(BearerAuthHeaderSchema), authController.verifyUser);

authRouter.post('/ensure-user', validateHeaders(BearerAuthHeaderSchema), authController.ensureUser);

export default authRouter;

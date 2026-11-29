import { HTTP_HEADERS, MESSAGES } from '@repo/platform-config';
import { api, getTradingDatabase } from '@repo/trading-database';
import type { NextFunction, RequestHandler, Response } from 'express';

import { decodeAccessToken } from '../features/auth/services/jwt-payload.js';
import type { AuthenticatedRequest } from '../features/auth/types/auth-request.js';
import ResponseWriter from '../http/api-response-writer.js';

const authMiddlewareFunc = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.header(HTTP_HEADERS.AUTHORIZATION);
    const token = authHeader?.replace(HTTP_HEADERS.BEARER_PREFIX, '');

    if (!token) {
      return ResponseWriter.unauthorized(res, MESSAGES.ACCESS_DENIED_NO_TOKEN);
    }

    const decoded = decodeAccessToken(token);

    if (!decoded.ok) {
      if (decoded.reason === 'wrong_type') {
        return ResponseWriter.unauthorized(res, MESSAGES.INVALID_TOKEN_TYPE);
      }
      if (decoded.reason === 'bad_payload') {
        return ResponseWriter.unauthorized(res, MESSAGES.INVALID_TOKEN_NO_USER_ID);
      }
      return ResponseWriter.unauthorized(res, MESSAGES.INVALID_TOKEN);
    }

    const { userId, email, firstName, lastName } = decoded.payload;

    const user = await getTradingDatabase().query(api.users.getByUserIdOrEmail, {
      userId,
      email,
    });

    if (!user) {
      return ResponseWriter.unauthorized(res, MESSAGES.USER_NOT_FOUND);
    }

    req.user = {
      id: user.userID,
      email: user.email,
      firstName,
      lastName,
    };
    next();
  } catch (error) {
    console.error('Auth middleware error:', error);
    ResponseWriter.unauthorized(res, MESSAGES.INVALID_TOKEN);
  }
};

export const authMiddleware: RequestHandler = (req, res, next) => {
  return authMiddlewareFunc(req as AuthenticatedRequest, res, next);
};

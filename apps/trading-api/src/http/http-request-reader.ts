import { HTTP_HEADERS } from '@repo/platform-config';
import type { Request } from 'express';

import type { AuthenticatedRequest } from '../features/auth/types/auth-request.js';

/** Reads bearer tokens and the authenticated user from Express requests. */
export default class HttpRequestReader {
  static getBearerToken(req: Request): string | null {
    const authHeader = req.header(HTTP_HEADERS.AUTHORIZATION);
    const token = authHeader?.replace(HTTP_HEADERS.BEARER_PREFIX, '');
    return token || null;
  }

  static getAuthenticatedUser(req: Request) {
    return (req as AuthenticatedRequest).user;
  }
}

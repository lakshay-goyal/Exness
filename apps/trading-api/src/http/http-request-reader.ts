import { HTTP_HEADERS } from '@repo/platform-config';
import type { Request } from 'express';

import type { AuthenticatedRequest } from '../features/auth/types/auth-request.js';

/** Reads bearer tokens, body/query values, and the authenticated user from Express requests. */
export default class HttpRequestReader {
  static getBearerToken(req: Request): string | null {
    const authHeader = req.header(HTTP_HEADERS.AUTHORIZATION);
    const token = authHeader?.replace(HTTP_HEADERS.BEARER_PREFIX, '');
    return token || null;
  }

  static getBodyField<T>(req: Request, field: string): T | undefined {
    const body: unknown = req.body;
    if (typeof body !== 'object' || body === null) return undefined;
    return (body as Record<string, T | undefined>)[field];
  }

  static getQueryParam(req: Request, param: string): string | undefined {
    const value = req.query[param];
    return typeof value === 'string' ? value : undefined;
  }

  static getAuthenticatedUser(req: Request) {
    return (req as AuthenticatedRequest).user;
  }
}

import { asyncHandler } from '@repo/runtime-validation/error-handler';
import type { Request, Response } from 'express';

import ResponseWriter from '../../../http/api-response-writer.js';
import HttpRequestReader from '../../../http/http-request-reader.js';
import { authService } from '../services/auth.service.js';

class AuthController {
  getMobileSessionToken = asyncHandler(async (req: Request, res: Response) => {
    const result = await authService.getMobileSessionToken(req);

    if (!result.ok) {
      return ResponseWriter.unauthorized(res, result.error);
    }

    return ResponseWriter.success(res, result.data);
  });

  refreshMobileToken = asyncHandler(async (req: Request, res: Response) => {
    // Validation middleware ensures req.body.refreshToken exists and is valid
    const { refreshToken } = req.body as { refreshToken: string };
    const result = await authService.refreshMobileToken(req, refreshToken);

    if (!result.ok) {
      return ResponseWriter.unauthorized(res, result.error);
    }

    return ResponseWriter.success(res, result.data);
  });

  setMobilePin = asyncHandler(async (req: Request, res: Response) => {
    // Validation middleware ensures req.body.pin exists and is valid
    const { pin } = req.body as { pin: string };
    const result = await authService.setMobilePin(req, pin);

    if (!result.ok) {
      if (result.error === 'No active auth session') {
        return ResponseWriter.unauthorized(res, result.error);
      }
      return ResponseWriter.badRequest(res, result.error);
    }

    return ResponseWriter.success(res, result.data);
  });

  login = asyncHandler(async (req: Request, res: Response) => {
    // Validation middleware ensures req.body.email exists and is valid
    const { email } = req.body as { email: string };
    const result = await authService.login(email);

    if (!result.ok) {
      if (result.error === 'Email is required') {
        return ResponseWriter.badRequest(res, result.error);
      }
      if ('statusCode' in result && result.statusCode !== undefined) {
        return ResponseWriter.error(res, result.statusCode, result.error);
      }
      return ResponseWriter.internalServerError(res, result.error);
    }

    return ResponseWriter.success(res, result.data);
  });

  verifyEmailLink = asyncHandler(async (req: Request, res: Response) => {
    // Validation middleware ensures req.query.token exists and is valid
    const { token } = req.query as { token: string };
    const result = await authService.verifyEmailLink(req, token);

    if (result.ok) {
      if ('redirect' in result && result.redirect) {
        ResponseWriter.redirect(res, result.redirect);
        return;
      }
      if ('text' in result && result.text) {
        return ResponseWriter.text(res, 200, result.text);
      }
    }

    if (!result.ok) {
      if ('statusCode' in result && result.statusCode !== undefined) {
        return ResponseWriter.text(res, result.statusCode, result.error);
      }
      return ResponseWriter.text(res, 401, result.error);
    }

    return ResponseWriter.text(res, 401, 'Invalid token ❌');
  });

  verifyUser = asyncHandler(async (req: Request, res: Response) => {
    const token = HttpRequestReader.getBearerToken(req);

    if (!token) {
      return ResponseWriter.unauthorized(res, 'No token provided.');
    }

    const result = await authService.verifyUser(req, token);

    if (!result.ok) {
      if ('exists' in result && !result.exists) {
        return ResponseWriter.notFound(res, result.error);
      }
      if (result.error === 'Invalid token payload.' || result.error === 'Invalid token type.') {
        return ResponseWriter.badRequest(res, result.error);
      }
      return ResponseWriter.unauthorized(res, result.error);
    }

    return ResponseWriter.success(res, result.data);
  });

  ensureUser = asyncHandler(async (req: Request, res: Response) => {
    const token = HttpRequestReader.getBearerToken(req);

    if (!token) {
      return ResponseWriter.unauthorized(res, 'No token provided.');
    }

    const result = await authService.ensureUser(req, token);

    if (!result.ok) {
      if (result.error === 'Invalid token payload.') {
        return ResponseWriter.badRequest(res, result.error);
      }
      if (result.error === 'Failed to ensure user, but request was sent to Engine') {
        return ResponseWriter.internalServerError(res, result.error);
      }
      return ResponseWriter.unauthorized(res, result.error);
    }

    return ResponseWriter.success(res, result.data);
  });
}

export const authController = new AuthController();

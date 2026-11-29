import { ApiError } from '@repo/shared-contracts/errors/api-error';
import ResponseWriter from '@repo/shared-contracts/http/response-writer';
import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
export { ApiError } from '@repo/shared-contracts/errors/api-error';

/**
 * Custom API Error class for structured error handling
 * Extends the native Error class with HTTP status codes and additional metadata
 */

/**
 * Async handler wrapper - eliminates need for try-catch in controllers
 * Wraps async route handlers to catch errors and pass them to next()
 */
export const asyncHandler = <T extends Request>(
  fn: (req: T, res: Response, next: NextFunction) => Promise<unknown>,
) => {
  return (req: T, res: Response, next: NextFunction): void => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

/**
 * Global error handling middleware
 * This should be registered last in your Express app
 */
export const globalErrorHandler = (
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void => {
  // Handle known operational errors
  if (err instanceof ApiError) {
    if (err.statusCode >= 500) {
      console.error('Operational error:', err);
    }

    ResponseWriter.error(res, err.statusCode, err.message);
    return;
  }

  // Handle Zod validation errors (should be caught by validation middleware, but just in case)
  if (err instanceof ZodError) {
    const firstIssue = err.issues[0];
    const message = firstIssue ? firstIssue.message : 'Validation failed';
    ResponseWriter.badRequest(res, message);
    return;
  }

  // Convex call failures (deployment unreachable, function threw)
  if (err.name === 'ConvexError' || err.message.includes('[CONVEX')) {
    console.error('Convex error:', err);
    ResponseWriter.internalServerError(res, 'Database error occurred');
    return;
  }

  // Handle JWT errors
  if (err.name === 'JsonWebTokenError') {
    ResponseWriter.unauthorized(res, 'Invalid token');
    return;
  }

  if (err.name === 'TokenExpiredError') {
    ResponseWriter.unauthorized(res, 'Token expired');
    return;
  }

  // Handle syntax errors (malformed JSON)
  if (err instanceof SyntaxError && 'body' in err) {
    ResponseWriter.badRequest(res, 'Invalid JSON in request body');
    return;
  }

  // Log unexpected errors
  console.error('Unexpected error:', err);

  // Return generic error for non-operational errors in production
  const isDevelopment = process.env.NODE_ENV === 'development';
  const message = isDevelopment ? err.message : 'Something went wrong';

  ResponseWriter.internalServerError(res, message);
};

/**
 * 404 Not Found handler for undefined routes
 */
export const notFoundHandler = (req: Request, res: Response): void => {
  ResponseWriter.notFound(res, `Route ${req.method} ${req.path} not found`);
};

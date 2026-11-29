// Main validation module exports
// This is the primary entry point for all validation-related functionality

// Validation middleware
export {
  validateBody,
  validateHeaders,
  validateParams,
  validateQuery,
  validateRequest,
} from '@repo/runtime-validation/middleware';

// Error handling utilities
export {
  ApiError,
  asyncHandler,
  globalErrorHandler,
  notFoundHandler,
} from '@repo/runtime-validation/error-handler';

// Validation schemas
export * from '@repo/runtime-validation';

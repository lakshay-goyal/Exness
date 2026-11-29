export class ApiError extends Error {
  public readonly statusCode: number;
  public readonly isOperational: boolean;
  public readonly errorCode?: string;

  constructor(message: string, statusCode = 500, errorCode?: string, isOperational = true) {
    super(message);
    this.statusCode = statusCode;
    this.errorCode = errorCode;
    this.isOperational = isOperational;

    // Maintains proper stack trace for where our error was thrown
    Error.captureStackTrace(this, this.constructor);
  }

  /**
   * Creates a 400 Bad Request error
   */
  static badRequest(message = 'Bad Request', errorCode?: string): ApiError {
    return new ApiError(message, 400, errorCode);
  }

  /**
   * Creates a 401 Unauthorized error
   */
  static unauthorized(message = 'Unauthorized', errorCode?: string): ApiError {
    return new ApiError(message, 401, errorCode);
  }

  /**
   * Creates a 403 Forbidden error
   */
  static forbidden(message = 'Forbidden', errorCode?: string): ApiError {
    return new ApiError(message, 403, errorCode);
  }

  /**
   * Creates a 404 Not Found error
   */
  static notFound(message = 'Not Found', errorCode?: string): ApiError {
    return new ApiError(message, 404, errorCode);
  }

  /**
   * Creates a 408 Request Timeout error
   */
  static timeout(message = 'Request Timeout', errorCode?: string): ApiError {
    return new ApiError(message, 408, errorCode);
  }

  /**
   * Creates a 409 Conflict error
   */
  static conflict(message = 'Conflict', errorCode?: string): ApiError {
    return new ApiError(message, 409, errorCode);
  }

  /**
   * Creates a 422 Unprocessable Entity error
   */
  static unprocessable(message = 'Unprocessable Entity', errorCode?: string): ApiError {
    return new ApiError(message, 422, errorCode);
  }

  /**
   * Creates a 500 Internal Server Error
   */
  static internal(message = 'Internal Server Error', errorCode?: string): ApiError {
    return new ApiError(message, 500, errorCode, false);
  }
}

// ============================================
// HTTP Status Codes
// ============================================
export const HTTP_STATUS = {
  OK: 200,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  NOT_FOUND: 404,
  REQUEST_TIMEOUT: 408,
  TOO_MANY_REQUESTS: 429,
  INTERNAL_SERVER_ERROR: 500,
  SERVICE_UNAVAILABLE: 503,
} as const;

// ============================================
// HTTP Headers
// ============================================
export const HTTP_HEADERS = {
  CONTENT_TYPE: 'content-type',
  AUTHORIZATION: 'Authorization',
  BEARER_PREFIX: 'Bearer ',
} as const;

// ============================================
// API Routes
// ============================================
export const API_ROUTES = {
  AUTH_BASE: '/api/auth',
  AUTH: '/api/v1/auth',
  BALANCE: '/api/v1/balance',
  ASSETS: '/api/v1/supportedAssets',
  CANDLES: '/api/v1/candles',
  TRADE: '/api/v1/trade',
} as const;

// ============================================
// Response Messages
// ============================================
export const MESSAGES = {
  SUCCESS: 'Success',
  ERROR: 'Error',
  UNAUTHORIZED: 'Unauthorized',
  NOT_FOUND: 'Not Found',
  BAD_REQUEST: 'Bad Request',
  INTERNAL_SERVER_ERROR: 'Internal Server Error',
  SERVER_RUNNING: 'Server Running',
  ACCESS_DENIED_NO_TOKEN: 'Access denied. No token provided.',
  INVALID_TOKEN_TYPE: 'Invalid token type.',
  INVALID_TOKEN_NO_USER_ID: 'Invalid token: userId not found.',
  USER_NOT_FOUND: 'User not found in database. Please login again.',
  INVALID_TOKEN: 'Invalid token.',
} as const;

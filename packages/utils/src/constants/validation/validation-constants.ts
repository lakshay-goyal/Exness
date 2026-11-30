// ============================================
// Validation Constants
// ============================================
export const VALIDATION = {
  PIN_MIN_LENGTH: 4,
  PIN_MAX_LENGTH: 6,
  MIN_ORDER_AMOUNT: 0,
  MAX_LEVERAGE: 100,
  MAX_ORDER_QUANTITY: 1_000_000,
  MAX_PRICE: 1_000_000_000,
  MAX_SLIPPAGE_PERCENT: 100,
  MAX_TOKEN_LENGTH: 4096,
  MAX_ID_LENGTH: 128,
} as const;

// ============================================
// Error Messages (Validation)
// ============================================
export const ERROR_MESSAGES = {
  INVALID_EMAIL: 'Invalid email format',
  INVALID_ID_FORMAT: 'Invalid ID format',
  TOKEN_EMPTY: 'Token cannot be empty',
  PIN_LENGTH: 'PIN must be 4 to 6 digits',
  POSITIVE_NUMBER: 'Value must be greater than 0',
  POSITIVE_INTEGER: 'Value must be a positive integer',
  NON_NEGATIVE_NUMBER: 'Value must be zero or greater',
  INVALID_SYMBOL_FORMAT:
    'Symbol must be uppercase letters, numbers, or underscores (e.g. ETH_USDC_PERP, BTCUSDT)',
  ORDER_SIDE_INVALID: "Order type must be either 'buy' or 'sell'",
  INVALID_CANDLE_INTERVAL: 'Invalid candle interval',
  TOKEN_TOO_LONG: 'Token is too long',
  INVALID_INTEGER: 'Value must be a whole number',
  QUANTITY_TOO_HIGH: 'Quantity is too large',
  PRICE_TOO_HIGH: 'Price is too large',
  INVALID_BEARER_TOKEN: 'Authorization header must be "Bearer <token>"',
} as const;

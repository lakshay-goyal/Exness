// ============================================
// Order Types
// ============================================
export const ORDER_SIDES = ['buy', 'sell'] as const;

// ============================================
// Default Values
// ============================================
export const DEFAULTS = {
  INITIAL_USER_BALANCE: 500000,
  /** Slippage tolerance (%) applied when an order does not send one. */
  SLIPPAGE_PERCENT: 0.5,
} as const;

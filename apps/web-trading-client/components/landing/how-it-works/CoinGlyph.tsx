'use client';

import type { ReactElement } from 'react';

/* ------------------------------------------------------------------ */
/* Shared bits                                                         */
/* ------------------------------------------------------------------ */

const COINS: Record<string, { color: string; glyph: string }> = {
  BTC: { color: '#f7931a', glyph: '₿' },
  ETH: { color: '#8c9eff', glyph: 'Ξ' },
  SOL: { color: '#b18cff', glyph: 'S' },
  BNB: { color: '#f3ba2f', glyph: 'B' },
  XRP: { color: '#d4d4d8', glyph: 'X' },
};

export function CoinGlyph({ sym }: { sym: string }): ReactElement {
  const coin = COINS[sym] ?? { color: '#a1a1aa', glyph: sym.charAt(0) };
  return (
    <span
      aria-hidden="true"
      className="flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold"
      style={{
        color: coin.color,
        background: `color-mix(in srgb, ${coin.color} 14%, transparent)`,
        boxShadow: `inset 0 0 0 1px color-mix(in srgb, ${coin.color} 28%, transparent)`,
      }}
    >
      {coin.glyph}
    </span>
  );
}

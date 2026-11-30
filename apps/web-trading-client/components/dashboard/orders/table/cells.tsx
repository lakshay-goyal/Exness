'use client';

import { type ReactElement } from 'react';

import { cx, getMarketCode } from '../../shared/format';
import { CoinGlyph } from '../../shared/ui';

export function SidePill({ type }: { type: string }): ReactElement {
  const buy = type === 'Buy';
  return (
    <span
      className={cx(
        'inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset',
        buy
          ? 'text-profit bg-emerald-400/10 ring-emerald-400/20'
          : 'text-loss bg-rose-500/10 ring-rose-500/20',
      )}
    >
      <span className={cx('size-1.5 rounded-full', buy ? 'bg-profit' : 'bg-loss')} />
      {type}
    </span>
  );
}

export function SymbolCell({
  symbol,
  leverage,
}: {
  symbol: string;
  leverage: number;
}): ReactElement {
  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <CoinGlyph symbol={symbol} size="sm" />
      <div className="min-w-0">
        <p className="truncate text-sm font-medium text-zinc-100">{getMarketCode(symbol)}/USDC</p>
        <p className="tabular font-mono text-[10px] text-zinc-500">{leverage}x</p>
      </div>
    </div>
  );
}

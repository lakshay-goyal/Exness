'use client';

import type { ReactElement } from 'react';

import { cx, formatMarketPrice, formatSignedCurrency } from '../shared/format';
import type { CryptoAsset } from '../shared/types';
import { DeltaPill, Sparkline } from '../shared/ui';

/** Expanded detail block for the market currently being charted. */
export function MarketDetails({
  asset,
  samples,
  pct,
  exposure,
}: {
  asset: CryptoAsset;
  samples: number[];
  pct: number | null;
  exposure?: { count: number; pnl: number };
}): ReactElement {
  const high = samples.length ? Math.max(...samples, asset.price) : asset.price;
  const low = samples.length ? Math.min(...samples, asset.price) : asset.price;
  const spread = Math.max(asset.ask - asset.bid, 0);
  const spreadBps = asset.price > 0 ? (spread / asset.price) * 10_000 : 0;
  // Where the live price sits inside the session range (0 = low, 1 = high).
  const position = high > low ? (asset.price - low) / (high - low) : 0.5;

  return (
    <div className="mt-2.5 space-y-2.5">
      <Sparkline
        values={samples}
        positive={(pct ?? 0) >= 0}
        width={220}
        height={40}
        className="h-10 w-full"
      />
      <dl className="grid grid-cols-3 gap-1.5 font-mono text-[10px]">
        {[
          { k: 'Bid', v: formatMarketPrice(asset.bid), tone: 'text-profit' },
          { k: 'Ask', v: formatMarketPrice(asset.ask), tone: 'text-loss' },
          { k: 'Spread', v: `${spreadBps.toFixed(1)}bp`, tone: 'text-zinc-200' },
        ].map((row) => (
          <div key={row.k} className="neu-inset rounded-lg px-2 py-1.5">
            <dt className="text-zinc-500">{row.k}</dt>
            <dd className={cx('tabular truncate', row.tone)}>{row.v}</dd>
          </div>
        ))}
      </dl>
      <div>
        <div className="flex justify-between font-mono text-[10px] text-zinc-500">
          <span>L {formatMarketPrice(low)}</span>
          <span>H {formatMarketPrice(high)}</span>
        </div>
        <div className="neu-inset relative mt-1 h-1.5 rounded-full">
          <span
            className="absolute top-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-zinc-100 shadow-[0_0_8px_rgba(255,255,255,0.6)] transition-[left] duration-500"
            style={{ left: `${Math.min(Math.max(position, 0), 1) * 100}%` }}
          />
        </div>
        <p className="mt-1 text-center text-[10px] text-zinc-600">Session range</p>
      </div>
      <div className="flex items-center justify-between gap-2 border-t border-white/[0.06] pt-2 text-[11px]">
        <span className="text-zinc-500">
          {exposure
            ? `${exposure.count} open position${exposure.count === 1 ? '' : 's'}`
            : 'No open positions'}
        </span>
        {exposure ? (
          <DeltaPill value={exposure.pnl} size="xs">
            {formatSignedCurrency(exposure.pnl)}
          </DeltaPill>
        ) : null}
      </div>
    </div>
  );
}

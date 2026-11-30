'use client';

import type { HoverState } from '@repo/shared-contracts/web-trading-client/components/dashboard/chart/PriceChart';
import type { Time } from 'lightweight-charts';
import type { ReactElement } from 'react';

import { cx, formatMarketPrice, formatSignedPercent } from '../shared/format';
import { TOOLTIP_WIDTH } from './chart-options';

export const formatCandleTime = (time: Time) =>
  new Date((time as number) * 1000).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

export function ChartTooltip({
  hover,
  rangeOpen,
  left,
}: {
  hover: HoverState;
  rangeOpen: number | null;
  left: number;
}): ReactElement {
  const { candle } = hover;
  const candleChange = candle.open ? ((candle.close - candle.open) / candle.open) * 100 : 0;
  const fromOpen = rangeOpen ? ((candle.close - rangeOpen) / rangeOpen) * 100 : null;
  const up = candle.close >= candle.open;
  return (
    <div
      className="pointer-events-none absolute top-4 z-10 rounded-xl border border-white/10 bg-[rgb(12_12_16/0.88)] p-3 shadow-[0_16px_40px_-12px_rgba(0,0,0,0.8)] backdrop-blur-md transition-[left] duration-75"
      style={{ left: Math.max(left, 8), width: TOOLTIP_WIDTH }}
    >
      <p className="font-mono text-[10px] text-zinc-500">{formatCandleTime(candle.time)}</p>
      <div className="mt-1 flex items-baseline justify-between gap-2">
        <span className="tabular font-mono text-base font-medium text-zinc-50">
          {formatMarketPrice(candle.close)}
        </span>
        <span className={cx('tabular font-mono text-[11px]', up ? 'text-profit' : 'text-loss')}>
          {formatSignedPercent(candleChange)}
        </span>
      </div>
      <dl className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 border-t border-white/[0.06] pt-2 font-mono text-[10px]">
        {(
          [
            ['O', candle.open],
            ['H', candle.high],
            ['L', candle.low],
            ['C', candle.close],
          ] as const
        ).map(([k, v]) => (
          <div key={k} className="flex justify-between gap-1">
            <dt className="text-zinc-500">{k}</dt>
            <dd className="tabular text-zinc-200">{formatMarketPrice(v)}</dd>
          </div>
        ))}
      </dl>
      {fromOpen !== null ? (
        <p className="mt-2 flex justify-between font-mono text-[10px] text-zinc-500">
          vs range open
          <span className={fromOpen >= 0 ? 'text-profit' : 'text-loss'}>
            {formatSignedPercent(fromOpen)}
          </span>
        </p>
      ) : null}
    </div>
  );
}

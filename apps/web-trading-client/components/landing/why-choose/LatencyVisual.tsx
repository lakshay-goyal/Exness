import type { ReactElement } from 'react';

import { cn } from '@/lib/utils';

/* ------------------------------------------------------------------ */
/* Visuals                                                             */
/* ------------------------------------------------------------------ */

const LATENCY = [6, 12, 24, 42, 68, 90, 100, 86, 66, 48, 34, 25, 18, 13, 10, 7, 5, 4, 3, 2, 2, 1];

const P50_INDEX = 6;

export function LatencyVisual(): ReactElement {
  return (
    <div className="neu-inset rounded-2xl p-4 pb-3">
      <div className="mb-3 flex items-center justify-between font-mono text-[10px] tracking-[0.12em] text-zinc-500 uppercase">
        <span className="flex items-center gap-1.5">
          <span className="bg-profit animate-pulse-soft size-1.5 rounded-full" />
          Fill latency<span className="hidden sm:inline"> · last 10k orders</span>
        </span>
        <span className="text-zinc-400">p99 9.1ms</span>
      </div>
      <div className="relative flex h-28 items-end gap-[3px]">
        {LATENCY.map((h, i) => (
          <span
            key={i}
            className={cn(
              'wc-bar flex-1 rounded-t-[3px] transition-colors duration-300',
              i === P50_INDEX
                ? 'bg-gradient-to-t from-zinc-300 to-white'
                : i < 12
                  ? 'bg-gradient-to-t from-white/[0.06] to-white/25 group-hover:to-white/35'
                  : 'bg-white/[0.07]',
            )}
            style={{ height: `${h}%`, animationDelay: `${i * 35}ms` }}
          />
        ))}
        {/* p50 marker */}
        <span
          className="absolute -top-1 flex -translate-x-1/2 flex-col items-center"
          style={{ left: `${((P50_INDEX + 0.5) / LATENCY.length) * 100}%` }}
        >
          <span className="rounded-md bg-white px-1.5 py-0.5 font-mono text-[10px] font-medium text-black shadow-[0_6px_16px_-6px_rgb(255_255_255/0.5)]">
            p50 4.2ms
          </span>
        </span>
      </div>
      <div className="mt-2 flex justify-between border-t border-white/[0.05] pt-2 font-mono text-[10px] text-zinc-600">
        <span>0ms</span>
        <span>5ms</span>
        <span>10ms</span>
        <span>15ms</span>
      </div>
    </div>
  );
}

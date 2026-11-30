import type { ReactElement } from 'react';

import { cn } from '@/lib/utils';

const LEVER_TICKS = [1, 10, 25, 50, 75, 100];

export function LeverageVisual(): ReactElement {
  return (
    <div className="flex flex-col gap-4">
      <div className="neu-inset rounded-2xl px-5 pt-5 pb-4">
        <div className="relative h-2 rounded-full bg-black/40">
          <div className="absolute inset-y-0 left-0 w-full rounded-full bg-gradient-to-r from-zinc-700 via-zinc-400 to-white" />
          <span className="neu-sm absolute top-1/2 right-0 size-5 translate-x-1/3 -translate-y-1/2 rounded-full">
            <span className="absolute inset-[5px] rounded-full bg-white/80" />
          </span>
        </div>
        <div className="relative mt-3 h-4 font-mono text-[10px] text-zinc-500">
          {LEVER_TICKS.map((t) => (
            <span
              key={t}
              className={cn('absolute -translate-x-1/2', t === 100 && 'text-zinc-200')}
              style={{ left: `${((t - 1) / 99) * 100}%` }}
            >
              {t}×
            </span>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-3 gap-2">
        {[
          { k: 'Margin', v: '$250' },
          { k: 'Position', v: '$25,000' },
          { k: 'Mode', v: 'Isolated' },
        ].map((s) => (
          <div
            key={s.k}
            className="rounded-xl border border-white/[0.05] bg-white/[0.015] px-3 py-2.5"
          >
            <span className="block text-[10px] tracking-[0.12em] text-zinc-500 uppercase">
              {s.k}
            </span>
            <span className="tabular mt-0.5 block font-mono text-sm text-zinc-100">{s.v}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

import type { ReactElement } from 'react';

import { cn } from '@/lib/utils';

const DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

const NOW_HOUR = 14;

export function AlwaysOnVisual(): ReactElement {
  return (
    <div className="flex flex-col gap-4">
      <div>
        <div className="flex h-10 gap-[3px]">
          {Array.from({ length: 24 }, (_, h) => (
            <span
              key={h}
              className={cn(
                'flex-1 rounded-[3px]',
                h === NOW_HOUR
                  ? 'wc-hour bg-white shadow-[0_0_12px_rgb(255_255_255/0.45)]'
                  : 'bg-gradient-to-t from-white/[0.05] to-white/[0.16]',
              )}
            />
          ))}
        </div>
        <div className="mt-2 flex justify-between font-mono text-[10px] text-zinc-600">
          <span>00:00</span>
          <span>06:00</span>
          <span>12:00</span>
          <span>18:00</span>
          <span>24:00</span>
        </div>
      </div>
      <div className="flex items-center justify-between rounded-xl border border-white/[0.05] bg-white/[0.015] px-3 py-2">
        <div className="flex gap-1">
          {DAYS.map((d, i) => (
            <span
              key={i}
              className="flex size-6 items-center justify-center rounded-md bg-white/[0.06] font-mono text-[10px] text-zinc-300"
            >
              {d}
            </span>
          ))}
        </div>
        <span className="text-profit flex items-center gap-1.5 font-mono text-[10px] tracking-[0.12em] uppercase">
          <span className="bg-profit size-1.5 rounded-full" />
          Open
        </span>
      </div>
    </div>
  );
}

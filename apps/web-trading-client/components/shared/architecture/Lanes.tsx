import { ArrowRight } from 'lucide-react';
import type { ReactElement } from 'react';

import { cn } from '@/lib/utils';

/* ------------------------- narrow-screen lanes ------------------------ */

const LANES: Array<{ title: string; steps: string[] }> = [
  { title: 'Live prices', steps: ['Binance', 'Price Poller', 'Pub/Sub', 'WS cluster', 'FrontEnd'] },
  {
    title: 'Candles',
    steps: ['Price Poller', 'Queue', 'Batch Uploader', 'TimescaleDB', 'Candles', 'Backend'],
  },
  {
    title: 'Orders',
    steps: ['FrontEnd', 'Backend', 'Queue · /trade /balance /open', 'Engine', 'Queue', 'Backend'],
  },
  {
    title: 'Persistence',
    steps: ['Engine', 'Queue · users, close orders', 'DB storage', 'DB', 'Backend · /close data'],
  },
  { title: 'Recovery', steps: ['Engine + queues', 'Snapshots'] },
  {
    title: 'Side effects',
    steps: ['Backend', 'Queue', 'Email · SMS workers / Create transactions'],
  },
];

export function Lanes(): ReactElement {
  return (
    <ol className="flex flex-col gap-3 p-4 md:hidden" aria-label="System topology">
      {LANES.map((lane, i) => (
        <li key={lane.title} className="neu-inset rounded-2xl p-4">
          <p className="text-muted-foreground font-mono text-[10px] tracking-[0.14em] uppercase">
            {String(i + 1).padStart(2, '0')} · {lane.title}
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            {lane.steps.map((s, j) => (
              <span key={`${s}-${j}`} className="flex items-center gap-1.5">
                <span
                  className={cn(
                    'rounded-lg border px-2 py-1 text-[11.5px] leading-none',
                    s.startsWith('Queue')
                      ? 'border-hairline-strong text-muted-foreground rounded-full font-mono text-[10px]'
                      : s === 'Engine' || s === 'Backend' || s === 'FrontEnd'
                        ? 'border-white/30 bg-white/[0.06] text-white'
                        : 'border-hairline-strong bg-white/[0.02] text-white/85',
                  )}
                >
                  {s}
                </span>
                {j < lane.steps.length - 1 ? (
                  <ArrowRight className="size-3 text-white/30" aria-hidden="true" />
                ) : null}
              </span>
            ))}
          </div>
        </li>
      ))}
    </ol>
  );
}

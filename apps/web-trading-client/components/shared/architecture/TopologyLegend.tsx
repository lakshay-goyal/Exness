import type { ReactElement } from 'react';

import { cn } from '@/lib/utils';

/* ------------------------------- legend ------------------------------ */

const LEGEND: Array<{ label: string; swatch: string }> = [
  { label: 'Service', swatch: 'border-white/40 bg-white/[0.08]' },
  { label: 'Queue', swatch: 'border-white/20 bg-white/[0.03] rounded-full' },
  { label: 'Datastore', swatch: 'border-emerald-400/50 bg-emerald-400/10' },
  { label: 'Worker', swatch: 'border-amber-400/45 bg-amber-400/10 rounded-full' },
  { label: 'Snapshot', swatch: 'border-rose-400/55 bg-rose-400/10 rotate-45 rounded-[2px]' },
];

export function TopologyLegend({ className }: { className?: string }): ReactElement {
  return (
    <ul
      className={cn(
        'text-muted-foreground flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[10px] tracking-wider uppercase',
        className,
      )}
    >
      {LEGEND.map((l) => (
        <li key={l.label} className="flex items-center gap-2">
          <span className={cn('inline-block size-2.5 rounded-[3px] border', l.swatch)} />
          {l.label}
        </li>
      ))}
    </ul>
  );
}

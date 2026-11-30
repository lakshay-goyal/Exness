import type { ReactElement } from 'react';

import { cn } from '@/lib/utils';

export function RiskVisual(): ReactElement {
  const rows = [
    {
      label: 'TP',
      price: '99,800',
      y: 14,
      cls: 'text-profit bg-profit/10',
      stroke: 'var(--profit)',
    },
    {
      label: 'Entry',
      price: '97,400',
      y: 44,
      cls: 'text-zinc-300 bg-white/[0.06]',
      stroke: 'rgb(255 255 255 / 0.25)',
    },
    { label: 'SL', price: '95,000', y: 74, cls: 'text-loss bg-loss/10', stroke: 'var(--loss)' },
  ];
  return (
    <div className="relative h-[8.5rem]">
      <svg
        viewBox="0 0 240 88"
        className="absolute inset-0 h-full w-full"
        preserveAspectRatio="none"
      >
        {rows.map((r) => (
          <line
            key={r.label}
            x1="0"
            x2="240"
            y1={r.y}
            y2={r.y}
            style={{ stroke: r.stroke }}
            strokeOpacity="0.6"
            strokeDasharray="3 4"
            vectorEffect="non-scaling-stroke"
          />
        ))}
        <path
          d="M0,52 L18,47 L32,50 L46,44 L60,46 L76,38 L92,41 L106,33 L120,36 L136,28 L150,30 L164,22 L178,25 L192,18 L206,20 L220,15"
          pathLength={1}
          fill="none"
          stroke="rgb(255 255 255 / 0.85)"
          strokeWidth="1.5"
          vectorEffect="non-scaling-stroke"
          strokeLinejoin="round"
          className="wc-draw"
        />
      </svg>
      {rows.map((r) => (
        <span
          key={r.label}
          className={cn(
            'tabular absolute right-0 -translate-y-1/2 rounded-md px-1.5 py-0.5 font-mono text-[10px] backdrop-blur-sm',
            r.cls,
          )}
          style={{ top: `${(r.y / 88) * 100}%` }}
        >
          {r.label} {r.price}
        </span>
      ))}
    </div>
  );
}

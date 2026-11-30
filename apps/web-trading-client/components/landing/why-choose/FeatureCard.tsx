import type { LucideIcon } from 'lucide-react';
import type { ReactElement, ReactNode } from 'react';

import { cn } from '@/lib/utils';

export const MOTION_CSS = `
@keyframes wc-bar {
  from { transform: scaleY(0.15); opacity: 0.2; }
  to { transform: scaleY(1); opacity: 1; }
}
.wc-bar { transform-origin: bottom; animation: wc-bar 0.9s cubic-bezier(0.22, 1, 0.36, 1) both; }
@keyframes wc-draw { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
.wc-draw { stroke-dasharray: 1; animation: wc-draw 2.4s cubic-bezier(0.22, 1, 0.36, 1) both; }
@keyframes wc-hour { 0%, 100% { opacity: 0.55; } 50% { opacity: 1; } }
.wc-hour { animation: wc-hour 2.4s ease-in-out infinite; }
`;

/* ------------------------------------------------------------------ */
/* Card shell                                                          */
/* ------------------------------------------------------------------ */

export function FeatureCard({
  icon: Icon,
  title,
  metric,
  metricNote,
  description,
  className,
  children,
}: {
  icon: LucideIcon;
  title: string;
  metric: ReactNode;
  metricNote: string;
  description: string;
  className?: string;
  children: ReactNode;
}): ReactElement {
  return (
    <li
      className={cn(
        'surface surface-hover group relative flex flex-col overflow-hidden rounded-3xl p-6 hover:-translate-y-0.5 md:p-8',
        className,
      )}
    >
      {/* top lit edge on hover */}
      <span
        aria-hidden="true"
        className="absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100"
      />
      {/* soft corner glow */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 size-56 rounded-full bg-white/[0.03] blur-3xl transition-colors duration-500 group-hover:bg-white/[0.06]"
      />

      <div className="relative flex items-center gap-3">
        <span className="neu-sm flex size-9 items-center justify-center rounded-xl text-zinc-300 transition-colors duration-300 group-hover:text-white">
          <Icon className="size-4" strokeWidth={1.7} aria-hidden="true" />
        </span>
        <h3 className="font-display text-[15px] font-medium tracking-tight text-zinc-100">
          {title}
        </h3>
      </div>

      <div className="relative mt-7 flex items-baseline gap-3">
        <span className="font-display text-gradient tabular text-5xl leading-none font-medium tracking-[-0.04em] md:text-6xl">
          {metric}
        </span>
        <span className="font-mono text-[11px] tracking-[0.14em] text-zinc-500 uppercase">
          {metricNote}
        </span>
      </div>
      <p className="text-muted-foreground relative mt-3 max-w-sm text-sm leading-relaxed text-pretty">
        {description}
      </p>

      <div className="relative mt-8 flex flex-1 flex-col justify-end" aria-hidden="true">
        {children}
      </div>
    </li>
  );
}

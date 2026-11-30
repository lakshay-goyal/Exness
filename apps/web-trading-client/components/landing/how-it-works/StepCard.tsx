'use client';

import type { ReactElement, ReactNode } from 'react';

import { cn } from '@/lib/utils';

export function Label({ children }: { children: ReactNode }): ReactElement {
  return (
    <span className="block text-[10px] tracking-[0.14em] text-zinc-500 uppercase">{children}</span>
  );
}

const TOTAL_STEPS = 4;

export function StepCard({
  step,
  title,
  description,
  interactive = false,
  children,
}: {
  step: number;
  title: string;
  description: string;
  /** When true the visual contains real controls, so it is not hidden from AT. */
  interactive?: boolean;
  children: ReactNode;
}): ReactElement {
  const num = String(step).padStart(2, '0');
  return (
    <li className="surface surface-hover group relative flex flex-col overflow-hidden rounded-3xl hover:-translate-y-0.5">
      {/* top lit edge on hover */}
      <span
        aria-hidden="true"
        className="absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100"
      />
      {/* oversized ghost numeral */}
      <span
        aria-hidden="true"
        className="font-display pointer-events-none absolute -top-6 right-4 text-[9rem] leading-none font-semibold tracking-[-0.06em] text-transparent select-none md:text-[11rem]"
        style={{ WebkitTextStroke: '1px rgb(255 255 255 / 0.06)' }}
      >
        {num}
      </span>

      <div className="relative flex flex-col gap-3 p-6 pb-0 md:p-8 md:pb-0">
        <div className="flex items-center gap-3">
          <span className="neu-sm tabular flex h-7 items-center rounded-full px-2.5 font-mono text-[11px] tracking-[0.14em] text-zinc-200">
            STEP {num}
          </span>
          {/* progress through the flow */}
          <span className="flex gap-1" aria-hidden="true">
            {Array.from({ length: TOTAL_STEPS }, (_, i) => (
              <span
                key={i}
                className={cn('h-1 w-5 rounded-full', i < step ? 'bg-white/70' : 'bg-white/[0.08]')}
              />
            ))}
          </span>
        </div>
        <h3 className="font-display mt-1 text-2xl font-medium tracking-tight text-white md:text-[1.75rem]">
          {title}
        </h3>
        <p className="text-muted-foreground max-w-md text-[15px] leading-relaxed text-pretty">
          {description}
        </p>
      </div>

      <div
        className="@container relative mt-8 flex flex-1 flex-col justify-end"
        aria-hidden={interactive ? undefined : true}
      >
        {children}
      </div>
    </li>
  );
}

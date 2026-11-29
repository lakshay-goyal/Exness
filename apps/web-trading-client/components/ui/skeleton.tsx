import type { ComponentProps, ReactElement, ReactNode } from 'react';

import { cn } from '@/lib/utils';

export function Skeleton({ className, ...props }: ComponentProps<'div'>): ReactElement {
  return (
    <div
      {...props}
      aria-hidden="true"
      data-slot="skeleton"
      className={cn('rounded-md bg-white/[0.08] motion-safe:animate-pulse', className)}
    />
  );
}

export function LoadingSkeleton({
  children,
  label,
  className,
}: {
  children: ReactNode;
  label: string;
  className?: string;
}): ReactElement {
  return (
    <div role="status" aria-busy="true" className={className}>
      <span className="sr-only">{label}</span>
      <div aria-hidden="true">{children}</div>
    </div>
  );
}

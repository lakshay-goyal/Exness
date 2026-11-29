import type { DocSectionId } from '@repo/shared-contracts/web-trading-client/components/docs/DocSection';
import type { ReactElement, ReactNode } from 'react';

import { cn } from '@/lib/utils';

export const DOC_SECTIONS = [
  { id: 'overview', label: 'Overview' },
  { id: 'architecture', label: 'Architecture' },
  { id: 'infrastructure', label: 'Infrastructure' },
  { id: 'api-endpoints', label: 'API reference' },
] as const;

/** Endpoint groups, in display order. Shared by the reference and the sidebar. */
export const ENDPOINT_GROUPS = [
  'Authentication',
  'Market Data',
  'User Profile',
  'Trading Operations',
  'General',
] as const;

export const groupSlug = (tag: string): string =>
  `endpoints-${tag
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')}`;

/** One documentation chapter with numbered eyebrow, title and lede. */
export function DocSection({
  id,
  index,
  title,
  description,
  children,
  className,
}: {
  id: DocSectionId;
  index: number;
  title: ReactNode;
  description?: ReactNode;
  children: ReactNode;
  className?: string;
}): ReactElement {
  return (
    <section
      id={id}
      data-doc-section
      className={cn(
        'border-hairline scroll-mt-32 border-t pt-14 first:border-t-0 first:pt-0 lg:scroll-mt-24',
        className,
      )}
    >
      <header className="max-w-2xl">
        <p className="text-muted-foreground font-mono text-[11px] tracking-[0.16em] uppercase">
          {String(index).padStart(2, '0')} · {DOC_SECTIONS.find((s) => s.id === id)?.label}
        </p>
        <h2 className="font-display text-gradient mt-3 text-3xl font-medium tracking-[-0.03em] text-balance md:text-4xl">
          {title}
        </h2>
        {description ? (
          <p className="text-muted-foreground mt-4 text-base leading-relaxed text-pretty">
            {description}
          </p>
        ) : null}
      </header>
      <div className="mt-10">{children}</div>
    </section>
  );
}

/** Inline code chip. */
export function Code({ children }: { children: ReactNode }): ReactElement {
  return (
    <code className="border-hairline-strong rounded-md border bg-white/[0.04] px-1.5 py-0.5 font-mono text-[12px] text-white">
      {children}
    </code>
  );
}

/** Coloured HTTP method badge. */
export function MethodBadge({ method }: { method: string }): ReactElement {
  const m = method.toUpperCase();
  const tone =
    m === 'GET'
      ? 'border-emerald-400/25 bg-emerald-400/10 text-emerald-300'
      : m === 'POST'
        ? 'border-violet-400/25 bg-violet-400/10 text-violet-300'
        : m === 'DELETE'
          ? 'border-rose-400/25 bg-rose-400/10 text-rose-300'
          : 'border-amber-400/25 bg-amber-400/10 text-amber-300';
  return (
    <span
      className={cn(
        'inline-flex w-12 shrink-0 justify-center rounded-md border py-0.5 font-mono text-[10px] font-semibold tracking-wider',
        tone,
      )}
    >
      {m}
    </span>
  );
}

export type { DocSectionId } from '@repo/shared-contracts/web-trading-client/components/docs/DocSection';

import Link from 'next/link';
import type { ReactElement, ReactNode } from 'react';

import { cn } from '@/lib/utils';

/** Small pill label above section titles ("✦ Powerful Features"). */
export function Eyebrow({
  children,
  icon,
  className,
}: {
  children: ReactNode;
  icon?: ReactNode;
  className?: string;
}): ReactElement {
  return (
    <span
      className={cn(
        'neu-sm text-muted-foreground inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-medium tracking-[0.14em] uppercase',
        className,
      )}
    >
      {icon ?? <span className="bg-foreground/70 size-1.5 rounded-full" />}
      {children}
    </span>
  );
}

/** Centered (or left) section heading block with eyebrow, title and lede. */
export function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'center',
  className,
  children,
}: {
  eyebrow?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  align?: 'center' | 'left';
  className?: string;
  children?: ReactNode;
}): ReactElement {
  return (
    <div
      className={cn(
        'flex flex-col gap-4',
        align === 'center' ? 'mx-auto max-w-2xl items-center text-center' : 'max-w-2xl items-start',
        className,
      )}
    >
      {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
      <h2 className="font-display text-gradient text-3xl font-medium tracking-[-0.03em] text-balance sm:text-4xl md:text-5xl">
        {title}
      </h2>
      {description ? (
        <p className="text-muted-foreground text-base leading-relaxed text-pretty md:text-lg">
          {description}
        </p>
      ) : null}
      {children}
    </div>
  );
}

/** Wordmark used in navbar, footer, dashboard sidebar. */
export function Logo({
  className,
  href = '/',
}: {
  className?: string;
  href?: string;
}): ReactElement {
  return (
    <Link href={href} className={cn('group inline-flex items-center gap-2.5', className)}>
      <span className="neu-sm relative flex size-8 items-center justify-center rounded-lg">
        <svg viewBox="0 0 24 24" className="size-4" fill="none" aria-hidden="true">
          <path
            d="M4 17 9.5 11l3.5 3.5L20 7"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="20" cy="7" r="1.6" fill="currentColor" />
        </svg>
      </span>
      <span className="font-display text-[15px] font-semibold tracking-tight">CryptoCFD</span>
    </Link>
  );
}

/** Primary white pill CTA (matches refs: white bg, black text). */
export function PillButton({
  href,
  children,
  variant = 'solid',
  className,
}: {
  href: string;
  children: ReactNode;
  variant?: 'solid' | 'ghost';
  className?: string;
}): ReactElement {
  const base =
    'inline-flex h-10 items-center justify-center gap-2 rounded-full px-5 text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40';
  const styles =
    variant === 'solid'
      ? 'bg-white text-black shadow-[0_0_0_1px_rgba(255,255,255,0.6),0_8px_24px_-8px_rgba(255,255,255,0.35)] hover:bg-zinc-200'
      : 'neu-sm neu-pressable text-foreground hover:text-white';
  const isExternal = href.startsWith('http') || href.startsWith('#');
  if (isExternal) {
    return (
      <a href={href} className={cn(base, styles, className)}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={cn(base, styles, className)}>
      {children}
    </Link>
  );
}

/** Page-width container with consistent gutters. */
export function Container({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}): ReactElement {
  return (
    <div className={cn('mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8', className)}>{children}</div>
  );
}

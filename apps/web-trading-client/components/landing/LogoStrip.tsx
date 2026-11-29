import { Cloud, Container as ContainerIcon, Database, KeyRound, Layers, Leaf } from 'lucide-react';
import type { ReactElement, ReactNode } from 'react';

import { Container } from '@/components/shared/primitives';

const iconCls = 'size-5 shrink-0';

function BinanceMark(): ReactElement {
  return (
    <svg viewBox="0 0 24 24" className={iconCls} fill="currentColor" aria-hidden="true">
      <path d="m12 3 2.6 2.6L12 8.2 9.4 5.6 12 3Zm-6.4 6.4L8.2 12l-2.6 2.6L3 12l2.6-2.6Zm12.8 0L21 12l-2.6 2.6-2.6-2.6 2.6-2.6ZM12 9.4l2.6 2.6-2.6 2.6L9.4 12 12 9.4Zm0 6.4 2.6 2.6L12 21l-2.6-2.6 2.6-2.6Z" />
    </svg>
  );
}

function BunMark(): ReactElement {
  return (
    <svg viewBox="0 0 24 24" className={iconCls} fill="none" aria-hidden="true">
      <ellipse cx="12" cy="13" rx="9" ry="7" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="9.2" cy="12.4" r="1" fill="currentColor" />
      <circle cx="14.8" cy="12.4" r="1" fill="currentColor" />
      <path
        d="M10.6 15c.8.6 2 .6 2.8 0"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

function NextMark(): ReactElement {
  return (
    <svg viewBox="0 0 24 24" className={iconCls} fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="M9 16V8l7 9.2M15 8v5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function PrismaMark(): ReactElement {
  return (
    <svg viewBox="0 0 24 24" className={iconCls} fill="none" aria-hidden="true">
      <path
        d="M12.6 2.8 4.2 17.1a1 1 0 0 0 .5 1.4l7.6 2.6a1 1 0 0 0 .7 0l6.5-2.3a.8.8 0 0 0 .5-1L13.8 2.9a.7.7 0 0 0-1.2-.1Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path d="M13.2 3.2 12.6 21" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

const ITEMS: ReadonlyArray<{ name: string; mark: ReactNode }> = [
  { name: 'Binance', mark: <BinanceMark /> },
  { name: 'Redis Streams', mark: <Layers className={iconCls} aria-hidden="true" /> },
  { name: 'Better Auth', mark: <KeyRound className={iconCls} aria-hidden="true" /> },
  { name: 'PostgreSQL', mark: <Database className={iconCls} aria-hidden="true" /> },
  { name: 'MongoDB', mark: <Leaf className={iconCls} aria-hidden="true" /> },
  { name: 'Bun', mark: <BunMark /> },
  { name: 'Next.js', mark: <NextMark /> },
  { name: 'Docker', mark: <ContainerIcon className={iconCls} aria-hidden="true" /> },
  { name: 'Cloudflare', mark: <Cloud className={iconCls} aria-hidden="true" /> },
  { name: 'Prisma', mark: <PrismaMark /> },
];

function Row({ hidden = false }: { hidden?: boolean }): ReactElement {
  return (
    <ul
      className="flex shrink-0 items-center gap-12 pr-12 md:gap-16 md:pr-16"
      aria-hidden={hidden || undefined}
    >
      {ITEMS.map((item) => (
        <li
          key={item.name}
          className="font-display flex items-center gap-2.5 text-lg font-medium tracking-tight whitespace-nowrap text-zinc-500 transition-colors duration-300 hover:text-white"
        >
          {item.mark}
          {item.name}
        </li>
      ))}
    </ul>
  );
}

export function LogoStrip(): ReactElement {
  return (
    <section aria-labelledby="logo-strip-title" className="relative py-16 md:py-20">
      <Container>
        <p
          id="logo-strip-title"
          className="text-muted-foreground text-center text-sm tracking-tight"
        >
          Built on battle-tested infrastructure
        </p>
      </Container>
      <div className="mask-fade-x group mt-8 overflow-hidden">
        <div className="animate-marquee flex w-max group-hover:[animation-play-state:paused]">
          <Row />
          <Row hidden />
        </div>
      </div>
    </section>
  );
}

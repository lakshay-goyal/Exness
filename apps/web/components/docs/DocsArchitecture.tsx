import type { ReactElement, ReactNode } from 'react';
import { Code, DocSection } from '@/components/docs/DocSection';
import { FramedImage } from '@/components/docs/DocsOverview';
import { cn } from '@/lib/utils';

const V0_ISSUES: Array<[string, ReactNode]> = [
  [
    'State volatility',
    'Because matching state and ledger were inside server memory, restarting or crashing the process resulted in 100% loss of active order books and balances.',
  ],
  [
    'Unscalable matching',
    'Single-threaded CPU execution meant complex balance calculations and limit margin matches blocked the HTTP thread, resulting in high latency spikes under trade spikes.',
  ],
  [
    'Inefficient DB writes',
    'Writing every raw tick directly into a traditional PostgreSQL instance created heavy write lock bounds, causing massive CPU bottlenecks.',
  ],
];

const V1_UPGRADES: Array<[string, ReactNode]> = [
  [
    'Decoupled trading engine',
    'The Backend handles API requests and mounts user tokens, while the dedicated Engine microservice processes limits and liquidations in isolated processes with maximum safety.',
  ],
  [
    'Redis Stream broker',
    <>
      Redis streams act as message brokers. The Backend streams order events onto{' '}
      <Code>stream:exness</Code> and polls <Code>stream:exnessReceive</Code>. This creates an
      asynchronous, robust thread model capable of handling thousands of requests concurrently.
    </>,
  ],
  [
    'TimescaleDB integration',
    'Rather than querying simple Postgres models, high-frequency candlesticks are aggregate-chunked and written directly to a TimescaleDB hypertable for optimized, sub-millisecond query indices.',
  ],
  [
    'Asynchronous worker queues',
    'Non-critical paths like notifications, transaction journaling, and ledger snapshots are outsourced to background queue workers, eliminating API thread blocking.',
  ],
];

function VersionCard({
  version,
  title,
  status,
  tone,
  summary,
  image,
  listTitle,
  items,
}: {
  version: string;
  title: string;
  status: string;
  tone: 'legacy' | 'active';
  summary: ReactNode;
  image: { src: string; alt: string; width: number; height: number; caption: string };
  listTitle: string;
  items: Array<[string, ReactNode]>;
}): ReactElement {
  const active = tone === 'active';
  return (
    <article
      className={cn(
        'surface relative flex flex-col gap-6 rounded-3xl p-5 sm:p-7',
        active && 'ring-gradient',
      )}
    >
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="neu-sm flex h-8 items-center rounded-lg px-2.5 font-mono text-xs text-white">
            {version}
          </span>
          <h3 className="text-lg font-medium text-white">{title}</h3>
        </div>
        <span
          className={cn(
            'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium',
            active
              ? 'border-emerald-400/25 bg-emerald-400/10 text-emerald-300'
              : 'border-rose-400/25 bg-rose-400/10 text-rose-300',
          )}
        >
          <span
            className={cn(
              'size-1.5 rounded-full',
              active ? 'animate-pulse-soft bg-emerald-400' : 'bg-rose-400',
            )}
          />
          {status}
        </span>
      </header>
      <p className="text-muted-foreground text-sm leading-relaxed">{summary}</p>
      <FramedImage {...image} />
      <div>
        <p className="text-muted-foreground mb-3 font-mono text-[10px] tracking-[0.16em] uppercase">
          {listTitle}
        </p>
        <ul className="divide-hairline border-hairline divide-y rounded-2xl border">
          {items.map(([k, v]) => (
            <li key={k} className="flex flex-col gap-1 p-4 sm:flex-row sm:gap-6">
              <span className="text-sm font-medium text-white sm:w-48 sm:shrink-0">{k}</span>
              <span className="text-muted-foreground text-sm leading-relaxed">{v}</span>
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}

export function DocsArchitecture(): ReactElement {
  return (
    <DocSection
      id="architecture"
      index={2}
      title="Application architecture evolution"
      description="CryptoCFD is a highly responsive cryptocurrency leveraged trading platform. Below is a retrospective of the migration from an agile, single-instance architecture (v0) to a scalable, event-driven, low-latency execution framework (v1)."
    >
      <div className="flex flex-col gap-6">
        <VersionCard
          version="v1"
          title="Distributed architecture"
          status="Active production"
          tone="active"
          summary="The active system decouples state and scaling vectors into an event-driven core. The matching engine is extracted into an independent service (Engine), communicating through Redis Streams for thread-safe asynchronous order dispatching."
          image={{
            src: '/v1-architecture.png',
            alt: 'Event-driven microservices architecture (v1)',
            width: 1024,
            height: 679,
            caption: 'version 1 · event-driven topology',
          }}
          listTitle="Version 1 upgrades"
          items={V1_UPGRADES}
        />
        <VersionCard
          version="v0"
          title="Legacy monolith"
          status="Not scalable"
          tone="legacy"
          summary="The initial implementation was a single, centralized monolithic server. All critical components — web framework, HTTP routing, real-time matching, order books and position margins — were kept in memory inside a single Node.js thread."
          image={{
            src: '/v0-architecture.png',
            alt: 'Legacy monolithic architecture (v0)',
            width: 1024,
            height: 722,
            caption: 'version 0 · monolithic flow',
          }}
          listTitle="Version 0 bottlenecks"
          items={V0_ISSUES}
        />
      </div>
    </DocSection>
  );
}

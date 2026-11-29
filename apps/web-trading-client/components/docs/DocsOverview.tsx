import { Activity, CandlestickChart, Database, Mail, Radio, Server } from 'lucide-react';
import Image from 'next/image';
import type { ReactElement } from 'react';

import { Code, DocSection } from '@/components/docs/DocSection';
import { openapiSpec } from '@/lib/openapi-spec';

const PILLARS = [
  {
    icon: Server,
    title: 'Backend',
    body: 'REST API and auth. Hands trading work to the Engine over queues and serves /close data from the DB.',
  },
  {
    icon: Activity,
    title: 'Engine',
    body: 'Holds userData and open orders in memory; consumes /trade, /balance and /open from a queue and replies on another.',
  },
  {
    icon: Radio,
    title: 'Live prices',
    body: 'Price Poller takes Binance ticks and publishes bid/ask through Pub/Sub to a cluster of WS servers.',
  },
  {
    icon: CandlestickChart,
    title: 'Candles',
    body: 'A queue and Batch Uploader write ticks into TimescaleDB, which the Backend reads as candles.',
  },
  {
    icon: Database,
    title: 'Persistence',
    body: 'Users and closed orders flow through a queue to DB storage; Engine state is snapshotted for recovery.',
  },
  {
    icon: Mail,
    title: 'Workers',
    body: 'Signup and trade events fan out to Email and SMS workers; a separate queue creates transactions.',
  },
] as const;

/** Framed image card used across the docs. */
export function FramedImage({
  src,
  alt,
  width,
  height,
  caption,
  priority,
}: {
  src: string;
  alt: string;
  width: number;
  height: number;
  caption: string;
  priority?: boolean;
}): ReactElement {
  return (
    <figure className="surface overflow-hidden rounded-2xl">
      <div className="border-hairline flex items-center justify-between gap-3 border-b px-4 py-2.5">
        <div className="flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-white/15" />
          <span className="size-2 rounded-full bg-white/10" />
          <span className="size-2 rounded-full bg-white/5" />
        </div>
        <figcaption className="text-muted-foreground truncate font-mono text-[10px] tracking-wider uppercase">
          {caption}
        </figcaption>
      </div>
      <div className="bg-white/[0.015] p-2 sm:p-3">
        <Image
          src={src}
          alt={alt}
          width={width}
          height={height}
          priority={priority}
          sizes="(min-width: 1024px) 896px, 100vw"
          className="h-auto w-full rounded-xl object-contain"
        />
      </div>
    </figure>
  );
}

export function DocsOverview(): ReactElement {
  const endpointCount = Object.values(openapiSpec.paths).reduce(
    (n, ops) => n + Object.keys(ops).length,
    0,
  );
  const baseUrl = openapiSpec.servers[0]?.url ?? '/api/v1';

  return (
    <DocSection
      id="overview"
      index={1}
      title="How the platform fits together"
      description={
        <>
          Binance prices fan out to every client over WebSockets, orders travel from the Backend to
          an in-memory Engine through queues, and dedicated workers handle storage, candles and
          notifications — the topology above shows every hop. Every endpoint is served under{' '}
          <Code>{baseUrl}</Code>.
        </>
      }
    >
      <div className="grid grid-cols-3 gap-3">
        {[
          [String(endpointCount), 'Endpoints'],
          [openapiSpec.info.version, 'API version'],
          ['< 500ms', 'Cold recovery'],
        ].map(([v, k]) => (
          <div key={k} className="surface rounded-2xl p-4 sm:p-5">
            <p className="font-display tabular text-xl font-medium tracking-tight text-white sm:text-2xl">
              {v}
            </p>
            <p className="text-muted-foreground mt-1 text-[11px] tracking-wider uppercase">{k}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {PILLARS.map(({ icon: Icon, title, body }) => (
          <div key={title} className="surface flex gap-4 rounded-2xl p-5">
            <span className="neu-sm flex size-9 shrink-0 items-center justify-center rounded-xl">
              <Icon className="size-4 text-white/85" />
            </span>
            <div>
              <p className="text-sm font-medium text-white">{title}</p>
              <p className="text-muted-foreground mt-1 text-sm leading-relaxed">{body}</p>
            </div>
          </div>
        ))}
      </div>
    </DocSection>
  );
}

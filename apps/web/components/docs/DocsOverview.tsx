import type { ReactElement } from 'react';
import Image from 'next/image';
import { Activity, Database, Radio, Server } from 'lucide-react';
import { Code, DocSection } from '@/components/docs/DocSection';
import { openapiSpec } from '@/lib/openapi-spec';

const PILLARS = [
  {
    icon: Server,
    title: 'Backend API',
    body: 'Stateless REST gateway — auth, market data, balance and trades.',
  },
  {
    icon: Radio,
    title: 'Redis Streams',
    body: 'Ordered, asynchronous broker between the API and the Engine.',
  },
  {
    icon: Activity,
    title: 'Engine',
    body: 'In-memory matching, margin checks and liquidations on every tick.',
  },
  {
    icon: Database,
    title: 'Persistence',
    body: 'DBstorage worker writes to PostgreSQL / TimescaleDB; snapshots live in MongoDB.',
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
          Live market data streams from Binance, orders flow through the Backend API into the
          in-memory Engine via Redis Streams, and dedicated services persist state to PostgreSQL,
          TimescaleDB and MongoDB snapshots. Every endpoint is served under <Code>{baseUrl}</Code>.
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

      <div className="mt-6">
        <FramedImage
          src="/ExnessArchitecture.png"
          alt="CryptoCFD system architecture"
          width={1600}
          height={1062}
          caption="system architecture · overview"
          priority
        />
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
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

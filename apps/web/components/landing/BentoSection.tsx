import type { ReactElement, ReactNode } from 'react';
import { Container, SectionHeading } from '@/components/shared/primitives';
import { cn } from '@/lib/utils';
import { IsoStyles } from './isometric/IsoKit';
import { IsoEngine } from './isometric/IsoEngine';
import { IsoStreams } from './isometric/IsoStreams';
import { IsoCandles } from './isometric/IsoCandles';
import { IsoScale } from './isometric/IsoScale';
import { IsoShield } from './isometric/IsoShield';
import { IsoGlobe } from './isometric/IsoGlobe';
import { IsoSnapshot } from './isometric/IsoSnapshot';
import { IsoChip } from './isometric/IsoChip';

const BENTO_CSS = `
@keyframes bento-conic-spin { to { transform: translate(-50%, -50%) rotate(360deg); } }
.bento-conic { transform: translate(-50%, -50%); animation: bento-conic-spin 9s linear infinite; }
`;

interface Cell {
  key: string;
  tag: string;
  title: string;
  description: string;
  art: ReactNode;
  /** Grid placement classes. */
  span: string;
  /** Height of the illustration well below lg (lg uses flex-1). */
  artHeight?: string;
  conic?: boolean;
}

const CELLS: Cell[] = [
  {
    key: 'engine',
    tag: 'Engine',
    title: 'Matching engine, fully in memory',
    description:
      'The API calls the engine over a single HTTP RPC; orders are priced and margin-checked in RAM against live Binance ticks, so fills land in milliseconds.',
    art: <IsoEngine />,
    span: 'md:col-span-2 lg:col-span-4',
    artHeight: 'h-56 sm:h-72',
  },
  {
    key: 'auth',
    tag: 'Security',
    title: 'Secure auth, end to end',
    description:
      'Better Auth sessions in httpOnly cookies, Google OAuth and a PIN gate on sensitive actions keep every account locked down.',
    art: <IsoChip />,
    span: 'lg:col-span-2 lg:row-span-2',
    conic: true,
  },
  {
    key: 'streams',
    tag: 'Persistence',
    title: 'Redis Streams write-behind',
    description:
      'The engine never waits on a database: closed orders are XADDed to a stream, and a DBstorage worker drains it into Postgres, acking only after the write lands.',
    art: <IsoStreams />,
    span: 'lg:col-span-2',
  },
  {
    key: 'candles',
    tag: 'Market data',
    title: 'On-demand OHLC candles',
    description: 'Candles from 1m to 1d are pulled on demand from the Binance Kline API and streamed straight into the chart.',
    art: <IsoCandles />,
    span: 'lg:col-span-2',
  },
  {
    key: 'feed',
    tag: 'Realtime',
    title: 'Live Binance price feed',
    description:
      'bookTicker WebSockets stream bid / ask to every client and to the engine’s risk monitor — no polling, no stale quotes.',
    art: <IsoGlobe />,
    span: 'lg:col-span-2 lg:row-span-2',
  },
  {
    key: 'leverage',
    tag: 'Margin',
    title: '1:100 leverage & margin',
    description: 'Open up to 100× your margin. Exposure and required margin are recomputed on every tick.',
    art: <IsoScale />,
    span: 'lg:col-span-2',
  },
  {
    key: 'snapshots',
    tag: 'Durability',
    title: 'Crash-safe state',
    description:
      'Balances and open positions change in one Convex transaction, and the engine reloads them on boot, so a restart never strands your margin.',
    art: <IsoSnapshot />,
    span: 'lg:col-span-2',
  },
  {
    key: 'risk',
    tag: 'Risk',
    title: 'Take-profit & stop-loss',
    description:
      'Set exit levels when you open. The engine watches every tick and closes the position the instant price crosses your line.',
    art: <IsoShield />,
    span: 'md:col-span-2 lg:col-span-4',
    artHeight: 'h-56 sm:h-72',
  },
];

function CellBody({ cell }: { cell: Cell }): ReactElement {
  return (
    <>
      <div
        className={cn(
          'relative overflow-hidden lg:h-auto lg:min-h-[190px] lg:flex-1',
          cell.artHeight ?? 'h-60 sm:h-64',
        )}
      >
        {/* spotlight + dot field, fading out toward the edges */}
        <div aria-hidden="true" className="bg-dots mask-radial absolute inset-0 opacity-60" />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(ellipse_60%_55%_at_50%_38%,rgba(255,255,255,0.075),transparent_70%)]"
        />
        <div className="absolute inset-x-0 bottom-0 top-11 transition-transform duration-700 ease-out [mask-image:linear-gradient(to_bottom,#000_78%,transparent)] group-hover:-translate-y-1.5">
          {cell.art}
        </div>
        <span className="neu-sm text-muted-foreground absolute left-5 top-5 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em]">
          <span className="bg-foreground/60 size-1 rounded-full" />
          {cell.tag}
        </span>
      </div>
      <div className="relative px-6 pb-6 md:px-7 md:pb-7">
        <h3 className="text-foreground text-base font-medium tracking-tight md:text-[17px]">{cell.title}</h3>
        <p className="text-muted-foreground mt-1.5 max-w-xl text-pretty text-sm leading-relaxed lg:min-h-[4.25rem]">{cell.description}</p>
      </div>
    </>
  );
}

function BentoCell({ cell }: { cell: Cell }): ReactElement {
  if (cell.conic) {
    return (
      <div
        className={cn(
          'group relative isolate overflow-hidden rounded-3xl p-px shadow-[0_0_60px_-24px_rgba(139,92,246,0.55)]',
          cell.span,
        )}
      >
        <div
          aria-hidden="true"
          className="bento-conic absolute left-1/2 top-1/2 -z-10 aspect-square w-[320%] min-w-[1200px]"
          style={{
            background:
              'conic-gradient(from 0deg, transparent 0deg, rgba(167,139,250,0.95) 50deg, rgba(255,255,255,0.85) 80deg, rgba(251,146,60,0.55) 110deg, transparent 150deg, transparent 210deg, rgba(139,92,246,0.6) 260deg, transparent 310deg)',
          }}
        />
        <article className="bg-surface-1 relative flex h-full flex-col overflow-hidden rounded-[calc(1.5rem-1px)] bg-[linear-gradient(180deg,rgba(255,255,255,0.035),rgba(255,255,255,0.01))] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
          <CellBody cell={cell} />
        </article>
      </div>
    );
  }
  return (
    <article className={cn('surface surface-hover group relative flex flex-col overflow-hidden rounded-3xl', cell.span)}>
      <CellBody cell={cell} />
    </article>
  );
}

export function BentoSection(): ReactElement {
  return (
    <section id="platform" className="relative scroll-mt-24 py-24 md:py-32">
      <IsoStyles />
      <style href="bento-section-styles" precedence="default">
        {BENTO_CSS}
      </style>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 mx-auto h-[420px] max-w-4xl bg-[radial-gradient(ellipse_at_top,rgba(139,92,246,0.12),transparent_65%)]"
      />
      <Container className="relative">
        <SectionHeading
          eyebrow="Platform"
          title="Built like an exchange, not a demo"
          description="Every layer of CryptoCFD is engineered around two promises: your order fills fast, and your state is never lost."
        />
        <div className="mt-14 grid grid-cols-1 gap-4 md:mt-16 md:grid-cols-2 lg:auto-rows-[minmax(360px,auto)] lg:grid-cols-6">
          {CELLS.map((cell) => (
            <BentoCell key={cell.key} cell={cell} />
          ))}
        </div>
      </Container>
    </section>
  );
}

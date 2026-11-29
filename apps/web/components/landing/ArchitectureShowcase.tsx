import { ArrowRight, Boxes, RadioTower, RotateCcw } from 'lucide-react';
import type { ReactElement } from 'react';

import { ArchitectureDiagram } from '@/components/shared/ArchitectureDiagram';
import { Container, PillButton, SectionHeading } from '@/components/shared/primitives';

const DEEP_DIVES = [
  {
    icon: Boxes,
    tag: '01 · Engine',
    title: 'Queue-driven in-memory engine',
    body: 'The Backend never touches balances directly. /trade, /balance and /open go onto a queue, the Engine resolves them against userData and open orders held in memory, and the answer comes back on a second queue.',
  },
  {
    icon: RadioTower,
    tag: '02 · Prices',
    title: 'Bid/ask fan-out',
    body: 'A Price Poller ingests Binance ticks, publishes bid/ask through Pub/Sub to a cluster of WS servers that stream to every client, and batches candles into TimescaleDB.',
  },
  {
    icon: RotateCcw,
    tag: '03 · Recovery',
    title: 'Snapshots & persistence',
    body: 'Users and closed orders flow through a queue to DB storage, which writes the DB behind /close data. Engine and queue state is snapshotted, so a restart picks up where it left off.',
  },
] as const;

export function ArchitectureShowcase(): ReactElement {
  return (
    <section id="architecture" className="relative scroll-mt-20 py-24 md:py-32">
      <div className="bg-grid mask-radial pointer-events-none absolute inset-0 opacity-60" />
      <Container className="relative">
        <SectionHeading
          eyebrow="Architecture"
          title="From monolith to event-driven core"
          description="v0 kept everything in a single Node.js process. v1 splits it into a REST Backend, an in-memory Engine, a live price fan-out and dedicated workers — all talking through queues, so a crash never takes your balance with it."
        >
          <div className="mt-2 flex flex-wrap items-center justify-center gap-2 font-mono text-[11px] tracking-wider uppercase">
            <span className="border-hairline-strong text-muted-foreground rounded-full border px-3 py-1 line-through decoration-white/30">
              v0 · monolith
            </span>
            <ArrowRight className="text-muted-foreground size-3.5" />
            <span className="rounded-full border border-white/25 bg-white/[0.06] px-3 py-1 text-white">
              v1 · event-driven
            </span>
          </div>
        </SectionHeading>

        <ArchitectureDiagram className="mt-14 md:mt-20" />

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {DEEP_DIVES.map(({ icon: Icon, tag, title, body }) => (
            <article
              key={tag}
              className="surface surface-hover flex flex-col gap-4 rounded-2xl p-6"
            >
              <div className="flex items-center justify-between">
                <span className="neu-sm flex size-9 items-center justify-center rounded-xl">
                  <Icon className="size-4 text-white/80" />
                </span>
                <span className="text-muted-foreground font-mono text-[11px] tracking-wider uppercase">
                  {tag}
                </span>
              </div>
              <h3 className="text-base font-medium text-white">{title}</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">{body}</p>
            </article>
          ))}
        </div>

        <div className="mt-10 flex justify-center">
          <PillButton href="/docs" variant="ghost">
            Read the full docs <ArrowRight className="size-4" />
          </PillButton>
        </div>
      </Container>
    </section>
  );
}

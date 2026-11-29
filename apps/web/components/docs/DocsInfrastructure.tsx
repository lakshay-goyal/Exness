import { Boxes, DatabaseZap, RotateCcw } from 'lucide-react';
import type { ReactElement } from 'react';

import { DocSection } from '@/components/docs/DocSection';

const DEEP_DIVES = [
  {
    number: '01',
    icon: Boxes,
    title: 'Engine decoupling',
    description:
      'Moving the order-matching engine to a separate service ensures the Backend is entirely stateless. The API gateway can horizontally auto-scale behind standard routing loads, keeping the platform immune to HTTP floods.',
  },
  {
    number: '02',
    icon: DatabaseZap,
    title: 'TimescaleDB hypertable',
    description:
      'Market candles require specialized time-series indexes. TimescaleDB hypertables handle automatic data partitioning on temporal indexes, allowing the platform to store and query millions of candles at negligible cost.',
  },
  {
    number: '03',
    icon: RotateCcw,
    title: 'State snapshotting',
    description:
      'For maximum safety against reboots, the Engine snapshots active user balances and order inventories. Upon cold restart, the Engine re-loads the latest snapshot, bringing recovery time under 500 milliseconds.',
  },
] as const;

export function DocsInfrastructure(): ReactElement {
  return (
    <DocSection
      id="infrastructure"
      index={3}
      title="Platform infrastructure"
      description="Deep-dives into the technical foundations that power CryptoCFD's low-latency, production-grade trading experience."
    >
      <div className="grid gap-4 md:grid-cols-3">
        {DEEP_DIVES.map(({ number, icon: Icon, title, description }) => (
          <article
            key={number}
            className="surface surface-hover flex flex-col gap-4 rounded-2xl p-6"
          >
            <div className="flex items-center justify-between">
              <span className="neu-sm flex size-9 items-center justify-center rounded-xl">
                <Icon className="size-4 text-white/85" />
              </span>
              <span className="text-muted-foreground font-mono text-xs">{number}</span>
            </div>
            <h3 className="text-base font-medium text-white">{title}</h3>
            <p className="text-muted-foreground text-sm leading-relaxed">{description}</p>
          </article>
        ))}
      </div>
    </DocSection>
  );
}

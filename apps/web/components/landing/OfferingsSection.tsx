import type { ReactElement, ReactNode } from 'react';
import { Container, SectionHeading } from '@/components/shared/primitives';
import { cn } from '@/lib/utils';
import { IsoStyles } from './isometric/IsoKit';
import { IsoBalance, IsoGoal, IsoGrowth, IsoWallet } from './isometric/IsoOfferings';

interface Offering {
  title: string;
  description: string;
  art: ReactNode;
  /** Hairline dividers: stacked on mobile, 2×2 on md, a single row on lg. */
  border: string;
}

const OFFERINGS: Offering[] = [
  {
    title: 'Crypto CFDs',
    description: 'Go long or short on BTC, ETH, SOL and more — trade the price move without holding the coin.',
    art: <IsoGrowth />,
    border: 'border-b md:border-r lg:border-b-0',
  },
  {
    title: 'Margin wallet',
    description: 'One USD balance backs every position, with free margin updating live as prices move.',
    art: <IsoWallet />,
    border: 'border-b lg:border-b-0 lg:border-r',
  },
  {
    title: 'Risk balancing',
    description: 'Choose leverage up to 1:100 and see exactly how much margin each position locks up.',
    art: <IsoBalance />,
    border: 'border-b md:border-b-0 md:border-r',
  },
  {
    title: 'Goal-based limits',
    description: 'Pin take-profit and stop-loss targets so positions close themselves at your goal.',
    art: <IsoGoal />,
    border: '',
  },
];

function OfferingCard({ offering }: { offering: Offering }): ReactElement {
  return (
    <article className={cn('border-hairline group relative overflow-hidden p-6 md:p-7', offering.border)}>
      <div className="relative h-52 md:h-56">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(ellipse_50%_32%_at_50%_72%,rgba(255,255,255,0.045),transparent_70%)] opacity-80 transition-opacity duration-500 group-hover:opacity-100"
        />
        <div className="relative h-full transition-transform duration-500 ease-out will-change-transform group-hover:-translate-y-2 group-hover:scale-[1.02]">
          {offering.art}
        </div>
      </div>
      <h3 className="text-foreground mt-5 text-base font-medium tracking-tight">{offering.title}</h3>
      <p className="text-muted-foreground mt-2 text-pretty text-sm leading-relaxed">{offering.description}</p>
      {/* light sweep on hover */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 -left-2/3 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/[0.055] to-transparent opacity-0 transition-[left,opacity] duration-1000 ease-out group-hover:left-[130%] group-hover:opacity-100"
      />
    </article>
  );
}

export function OfferingsSection(): ReactElement {
  return (
    <section id="offerings" className="relative scroll-mt-24 py-24 md:py-32">
      <IsoStyles />
      <Container>
        <SectionHeading
          eyebrow="Core products"
          title="Explore our offerings"
          description="Exchange-grade tooling for crypto CFD trading, distilled into four building blocks."
        />
        <div className="surface ring-gradient mt-14 grid grid-cols-1 overflow-hidden rounded-3xl md:mt-16 md:grid-cols-2 lg:grid-cols-4">
          {OFFERINGS.map((o) => (
            <OfferingCard key={o.title} offering={o} />
          ))}
        </div>
      </Container>
    </section>
  );
}

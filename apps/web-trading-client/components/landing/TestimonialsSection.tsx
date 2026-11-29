import type { Testimonial } from '@repo/shared-contracts/web-trading-client/components/landing/TestimonialsSection';
import { Star } from 'lucide-react';
import type { ReactElement } from 'react';

import { Container, SectionHeading } from '@/components/shared/primitives';
import { cn } from '@/lib/utils';

const ROW_A: Testimonial[] = [
  {
    name: 'Maya Okafor',
    handle: '@mayatrades',
    quote: 'Fills are instant even when BTC rips 3% in a minute. Finally a terminal that keeps up.',
    rating: 5,
  },
  {
    name: 'Daniel Brooks',
    handle: '@dbrooks_fx',
    quote: 'Moved from a big-name broker. Spreads on ETH are tighter and the chart is far cleaner.',
    rating: 5,
  },
  {
    name: 'Aiko Tanaka',
    handle: '@aiko.t',
    quote: 'The demo account let me practice leverage properly before risking a cent. Huge.',
    rating: 5,
  },
  {
    name: 'Lucas Ferreira',
    handle: '@lucasf',
    quote: 'Liquidation alerts arrive before I even notice the move. That alone saved my week.',
    rating: 4,
  },
  {
    name: 'Priya Raman',
    handle: '@priya.quant',
    quote: 'The API docs are actually good. I had a bot placing orders in an afternoon.',
    rating: 5,
  },
];

const ROW_B: Testimonial[] = [
  {
    name: 'Jonas Weber',
    handle: '@jweber',
    quote: 'Clean UI, no clutter, no upsells. Just the order ticket and the market.',
    rating: 5,
  },
  {
    name: 'Sofia Marín',
    handle: '@sofi_scalps',
    quote: 'I scalp SOL all day — execution has been consistent through every volatile session.',
    rating: 5,
  },
  {
    name: 'Kwame Mensah',
    handle: '@kmensah',
    quote: 'Withdrawals and balances always reconcile. Trust is everything with leverage.',
    rating: 4,
  },
  {
    name: 'Elena Petrova',
    handle: '@elena.p',
    quote: 'Stop-loss and take-profit on every position by default. Exactly how it should be.',
    rating: 5,
  },
  {
    name: 'Ravi Shah',
    handle: '@ravishah',
    quote: 'Went from Standard to Pro in a month. Raw spreads make a real difference at size.',
    rating: 5,
  },
];

function initials(name: string): string {
  return name
    .split(' ')
    .map((p) => p[0] ?? '')
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

function TestimonialCard({ t }: { t: Testimonial }): ReactElement {
  return (
    <figure className="surface surface-hover flex w-[300px] shrink-0 flex-col gap-4 rounded-2xl p-5 sm:w-[360px] sm:p-6">
      <div className="flex items-center gap-0.5" aria-label={`${t.rating} out of 5 stars`}>
        {Array.from({ length: 5 }, (_, i) => (
          <Star
            key={i}
            className={cn(
              'size-3.5',
              i < t.rating ? 'fill-white text-white' : 'fill-white/10 text-white/10',
            )}
            aria-hidden="true"
          />
        ))}
      </div>
      <blockquote className="flex-1 text-sm leading-relaxed text-pretty text-white/85">
        &ldquo;{t.quote}&rdquo;
      </blockquote>
      <figcaption className="border-hairline flex items-center gap-3 border-t pt-4">
        <span className="neu-sm flex size-9 items-center justify-center rounded-full text-xs font-semibold text-white">
          {initials(t.name)}
        </span>
        <span className="flex flex-col leading-tight">
          <span className="text-sm font-medium text-white">{t.name}</span>
          <span className="text-muted-foreground font-mono text-xs">{t.handle}</span>
        </span>
      </figcaption>
    </figure>
  );
}

function MarqueeRow({
  items,
  reverse = false,
}: {
  items: Testimonial[];
  reverse?: boolean;
}): ReactElement {
  return (
    <div className="mask-fade-x group flex overflow-hidden">
      <div
        className="animate-marquee flex w-max gap-4 py-2 pr-4 group-hover:[animation-play-state:paused]"
        style={{
          animationDirection: reverse ? 'reverse' : 'normal',
          animationDuration: reverse ? '55s' : '48s',
        }}
      >
        {[...items, ...items].map((t, i) => (
          <div key={`${t.handle}-${i}`} aria-hidden={i >= items.length ? true : undefined}>
            <TestimonialCard t={t} />
          </div>
        ))}
      </div>
    </div>
  );
}

export function TestimonialsSection(): ReactElement {
  return (
    <section id="testimonials" className="relative overflow-hidden py-24 md:py-32">
      <Container>
        <SectionHeading
          eyebrow="Traders"
          title="Trusted by traders who sweat the details"
          description="From first-time demo users to high-volume scalpers — here's what they say after switching."
        />
      </Container>
      <div className="mt-14 flex flex-col gap-4 md:mt-20">
        <MarqueeRow items={ROW_A} />
        <MarqueeRow items={ROW_B} reverse />
      </div>
    </section>
  );
}

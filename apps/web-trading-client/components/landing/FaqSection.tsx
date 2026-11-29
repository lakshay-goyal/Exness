'use client';

import { ChevronDown, MessageCircle } from 'lucide-react';
import type { ReactElement } from 'react';
import { useId, useState } from 'react';

import { Container, PillButton, SectionHeading } from '@/components/shared/primitives';
import { cn } from '@/lib/utils';

const FAQS: Array<{ q: string; a: string }> = [
  {
    q: 'What is a crypto CFD?',
    a: 'A Contract for Difference lets you speculate on the price of a cryptocurrency without owning it. You profit or lose on the difference between the opening and closing price — and you can go long or short.',
  },
  {
    q: 'How does leverage work on CryptoCFD?',
    a: 'Leverage lets you open a position larger than your margin. With 1:100, $100 of margin controls a $10,000 position. Gains and losses are amplified equally, so always size positions with a stop-loss.',
  },
  {
    q: 'When does a position get liquidated?',
    a: 'The engine re-checks margin on every price tick. If your equity falls below the maintenance requirement for a position, it is closed automatically to protect your balance from going negative.',
  },
  {
    q: 'Where do your prices come from?',
    a: 'Live prices stream in from the Binance WebSocket feed. The engine applies the account spread and uses the result for execution, liquidations and your real-time P&L.',
  },
  {
    q: 'Is there a minimum deposit?',
    a: 'Demo accounts are free with a $10,000 virtual balance. Standard starts at $10 and Pro at $500. There are no account maintenance or inactivity fees.',
  },
  {
    q: 'What happens to my orders if the engine restarts?',
    a: 'Nothing is lost. Every open and close updates your balance and the position in a single Convex transaction, and on a cold restart the engine reloads all users and open positions before it accepts new orders.',
  },
  {
    q: 'Can I trade programmatically?',
    a: 'Yes. Every action in the terminal is backed by a documented REST API — authentication, market data, balance and trade endpoints. See the interactive reference on the docs page.',
  },
];

function FaqItem({
  q,
  a,
  open,
  onToggle,
}: {
  q: string;
  a: string;
  open: boolean;
  onToggle: () => void;
}): ReactElement {
  const id = useId();
  const btnId = `${id}-btn`;
  const panelId = `${id}-panel`;
  return (
    <div className={cn('surface rounded-2xl', open ? 'border-white/15!' : 'surface-hover')}>
      <h3>
        <button
          id={btnId}
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={onToggle}
          className="flex w-full items-center justify-between gap-4 rounded-2xl px-5 py-4 text-left focus-visible:ring-2 focus-visible:ring-white/25 focus-visible:outline-none sm:px-6 sm:py-5"
        >
          <span
            className={cn(
              'text-[15px] font-medium transition-colors',
              open ? 'text-white' : 'text-white/85',
            )}
          >
            {q}
          </span>
          <span
            className={cn(
              'flex size-8 shrink-0 items-center justify-center rounded-full transition-all duration-300',
              open ? 'bg-white text-black' : 'neu-sm text-white/80',
            )}
          >
            <ChevronDown
              className={cn('size-4 transition-transform duration-300', open && 'rotate-180')}
              aria-hidden="true"
            />
          </span>
        </button>
      </h3>
      <div
        id={panelId}
        role="region"
        aria-labelledby={btnId}
        className={cn(
          'grid transition-[grid-template-rows,opacity] duration-300 ease-out',
          open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0',
        )}
      >
        <div className="overflow-hidden">
          <p className="text-muted-foreground px-5 pr-14 pb-5 text-sm leading-relaxed sm:px-6 sm:pr-16 sm:pb-6">
            {a}
          </p>
        </div>
      </div>
    </div>
  );
}

export function FaqSection(): ReactElement {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section id="faq" className="relative scroll-mt-20 py-24 md:py-32">
      <Container>
        <div className="grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
          <div className="flex flex-col gap-8 lg:sticky lg:top-28 lg:self-start">
            <SectionHeading
              align="left"
              eyebrow="FAQ"
              title="Questions, answered"
              description="Everything you need to know about CFDs, leverage and how the platform works under the hood."
            />
            <div className="surface flex flex-col gap-4 rounded-2xl p-6">
              <span className="neu-sm flex size-10 items-center justify-center rounded-xl">
                <MessageCircle className="size-4 text-white/85" />
              </span>
              <div>
                <p className="text-base font-medium text-white">Still have questions?</p>
                <p className="text-muted-foreground mt-1 text-sm leading-relaxed">
                  Dig into the architecture and API reference, or open a demo and try it yourself.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <PillButton href="/docs" variant="ghost">
                  Read the docs
                </PillButton>
                <PillButton href="/login">Try demo</PillButton>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            {FAQS.map((item, i) => (
              <FaqItem
                key={item.q}
                q={item.q}
                a={item.a}
                open={open === i}
                onToggle={() => setOpen((cur) => (cur === i ? null : i))}
              />
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}

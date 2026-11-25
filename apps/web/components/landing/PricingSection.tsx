'use client';

import { useState } from 'react';
import type { ReactElement } from 'react';
import { ArrowUpRight, Check, FlaskConical, Gem, Sparkles } from 'lucide-react';
import { Container, PillButton, SectionHeading } from '@/components/shared/primitives';
import { cn } from '@/lib/utils';

type Market = 'majors' | 'alts';

interface Tier {
  name: string;
  icon: typeof Check;
  blurb: string;
  deposit: string;
  depositNote: string;
  spread: Record<Market, string>;
  stats: Array<[string, string]>;
  features: string[];
  cta: string;
  popular?: boolean;
}

const TIERS: Tier[] = [
  {
    name: 'Demo',
    icon: FlaskConical,
    blurb: 'Learn the terminal risk-free with live prices and virtual funds.',
    deposit: '$0',
    depositNote: '$10,000 virtual balance',
    spread: { majors: '0.06%', alts: '0.12%' },
    stats: [
      ['Leverage', '1:100'],
      ['Commission', 'None'],
    ],
    features: [
      'Live Binance price feed',
      'Full trading terminal',
      'Reset balance anytime',
      'Stop-loss & take-profit',
    ],
    cta: 'Try the demo',
  },
  {
    name: 'Standard',
    icon: Sparkles,
    blurb: 'Commission-free trading on every listed crypto CFD.',
    deposit: '$10',
    depositNote: 'minimum deposit',
    spread: { majors: '0.04%', alts: '0.09%' },
    stats: [
      ['Leverage', 'up to 1:100'],
      ['Commission', 'None'],
    ],
    features: [
      'All 30+ crypto CFDs',
      'Instant market execution',
      'Negative balance protection',
      'Real-time liquidation alerts',
      'Email & chat support',
    ],
    cta: 'Open Standard',
    popular: true,
  },
  {
    name: 'Pro',
    icon: Gem,
    blurb: 'Raw spreads and deeper leverage for high-volume traders.',
    deposit: '$500',
    depositNote: 'minimum deposit',
    spread: { majors: '0.01%', alts: '0.03%' },
    stats: [
      ['Leverage', 'up to 1:100'],
      ['Commission', '$3.50 / lot'],
    ],
    features: [
      'Raw interbank-grade spreads',
      'Priority order routing',
      'REST API access',
      'Dedicated account manager',
    ],
    cta: 'Go Pro',
  },
];

const MARKETS: Array<{ id: Market; label: string }> = [
  { id: 'majors', label: 'BTC · ETH' },
  { id: 'alts', label: 'Altcoins' },
];

export function PricingSection(): ReactElement {
  const [market, setMarket] = useState<Market>('majors');

  return (
    <section id="pricing" className="relative scroll-mt-20 py-24 md:py-32">
      <div className="pointer-events-none absolute top-40 left-1/2 h-72 w-[min(720px,90vw)] -translate-x-1/2 rounded-full bg-white/[0.035] blur-3xl" />
      <Container className="relative">
        <SectionHeading
          eyebrow="Accounts"
          title="Pick the account that fits how you trade"
          description="Transparent spreads, no hidden fees. Start on a demo, move to Standard when you're ready, and unlock raw pricing with Pro."
        >
          <div
            role="radiogroup"
            aria-label="Show spreads for"
            className="neu-inset mt-4 inline-flex items-center gap-1 rounded-full p-1"
          >
            {MARKETS.map((m) => {
              const on = market === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => setMarket(m.id)}
                  className={cn(
                    'h-8 rounded-full px-4 text-xs font-medium transition-all duration-300 focus-visible:ring-2 focus-visible:ring-white/30 focus-visible:outline-none',
                    on
                      ? 'neu-sm text-white'
                      : 'text-muted-foreground border border-transparent hover:text-white',
                  )}
                >
                  {m.label}
                </button>
              );
            })}
          </div>
        </SectionHeading>

        <div className="mt-14 grid items-stretch gap-5 md:mt-16 lg:grid-cols-3">
          {TIERS.map((tier) => {
            const Icon = tier.icon;
            return (
              <article
                key={tier.name}
                className={cn(
                  'relative flex flex-col overflow-hidden rounded-3xl p-6 sm:p-8',
                  tier.popular
                    ? 'ring-gradient bg-[linear-gradient(180deg,rgba(255,255,255,0.13),rgba(255,255,255,0.04)_45%,rgba(255,255,255,0.015))] shadow-[0_30px_80px_-30px_rgba(255,255,255,0.18),inset_0_1px_0_rgba(255,255,255,0.18)] lg:-my-3 lg:py-11'
                    : 'surface',
                )}
              >
                {tier.popular ? (
                  <div className="pointer-events-none absolute -top-24 left-1/2 h-48 w-64 -translate-x-1/2 rounded-full bg-white/20 blur-3xl" />
                ) : null}

                <div className="relative flex items-center justify-between">
                  <span className="neu-sm flex size-10 items-center justify-center rounded-xl">
                    <Icon className="size-4 text-white/85" />
                  </span>
                  {tier.popular ? (
                    <span className="rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold text-black">
                      Popular
                    </span>
                  ) : null}
                </div>

                <h3 className="relative mt-6 text-lg font-medium text-white">{tier.name}</h3>
                <p className="text-muted-foreground relative mt-1.5 text-sm leading-relaxed">
                  {tier.blurb}
                </p>

                <div className="relative mt-6 flex items-end gap-2">
                  <span className="font-display tabular text-5xl font-medium tracking-[-0.04em] text-white">
                    {tier.deposit}
                  </span>
                  <span className="text-muted-foreground pb-1.5 text-xs">{tier.depositNote}</span>
                </div>

                <dl
                  className={cn(
                    'relative mt-6 grid grid-cols-3 gap-3 rounded-2xl border p-4',
                    tier.popular
                      ? 'border-white/15 bg-black/20'
                      : 'border-hairline bg-white/[0.015]',
                  )}
                >
                  <div>
                    <dt className="text-muted-foreground text-[10px] tracking-wider uppercase">
                      Spread
                    </dt>
                    <dd
                      key={`${tier.name}-${market}`}
                      className="tabular animate-fade-up mt-1 text-sm font-medium text-white"
                    >
                      {tier.spread[market]}
                    </dd>
                  </div>
                  {tier.stats.map(([k, v]) => (
                    <div key={k}>
                      <dt className="text-muted-foreground text-[10px] tracking-wider uppercase">
                        {k}
                      </dt>
                      <dd className="mt-1 text-sm font-medium text-white">{v}</dd>
                    </div>
                  ))}
                </dl>

                <ul className="relative mt-6 flex-1 space-y-3">
                  {tier.features.map((f) => (
                    <li key={f} className="flex items-start gap-3 text-sm">
                      <span
                        className={cn(
                          'mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full',
                          tier.popular
                            ? 'bg-white text-black'
                            : 'border-hairline-strong border text-white/80',
                        )}
                      >
                        <Check className="size-2.5" strokeWidth={3} />
                      </span>
                      <span className={tier.popular ? 'text-white/90' : 'text-muted-foreground'}>
                        {f}
                      </span>
                    </li>
                  ))}
                </ul>

                <PillButton
                  href="/login"
                  variant={tier.popular ? 'solid' : 'ghost'}
                  className="relative mt-8 h-11 w-full"
                >
                  {tier.cta} <ArrowUpRight className="size-4" />
                </PillButton>
              </article>
            );
          })}
        </div>

        <p className="text-muted-foreground mt-10 text-center text-xs">
          Spreads shown are indicative minimums and vary with market conditions. Leverage increases
          risk.
        </p>
      </Container>
    </section>
  );
}

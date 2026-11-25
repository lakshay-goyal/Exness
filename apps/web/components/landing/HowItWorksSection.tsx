'use client';

import { useState } from 'react';
import type { ReactElement, ReactNode } from 'react';
import { ArrowDownLeft, Check, Gift, Mail, Search } from 'lucide-react';
import { Container, SectionHeading } from '@/components/shared/primitives';
import { cn } from '@/lib/utils';

/* ------------------------------------------------------------------ */
/* Shared bits                                                         */
/* ------------------------------------------------------------------ */

const COINS: Record<string, { color: string; glyph: string }> = {
  BTC: { color: '#f7931a', glyph: '₿' },
  ETH: { color: '#8c9eff', glyph: 'Ξ' },
  SOL: { color: '#b18cff', glyph: 'S' },
  BNB: { color: '#f3ba2f', glyph: 'B' },
  XRP: { color: '#d4d4d8', glyph: 'X' },
};

function CoinGlyph({ sym, size = 'md' }: { sym: string; size?: 'sm' | 'md' }): ReactElement {
  const coin = COINS[sym] ?? { color: '#a1a1aa', glyph: sym.charAt(0) };
  return (
    <span
      aria-hidden="true"
      className={cn(
        'flex shrink-0 items-center justify-center rounded-full font-semibold',
        size === 'sm' ? 'size-6 text-[10px]' : 'size-7 text-[11px]',
      )}
      style={{
        color: coin.color,
        background: `color-mix(in srgb, ${coin.color} 14%, transparent)`,
        boxShadow: `inset 0 0 0 1px color-mix(in srgb, ${coin.color} 28%, transparent)`,
      }}
    >
      {coin.glyph}
    </span>
  );
}

function StepCard({
  step,
  title,
  description,
  interactive = false,
  children,
}: {
  step: string;
  title: string;
  description: string;
  /** When true the visual contains real controls, so it is not hidden from AT. */
  interactive?: boolean;
  children: ReactNode;
}): ReactElement {
  return (
    <li className="surface surface-hover group relative flex min-h-[27rem] flex-col overflow-hidden rounded-2xl hover:-translate-y-0.5">
      {/* top lit edge on hover */}
      <span
        aria-hidden="true"
        className="absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100"
      />
      <div className="flex flex-col gap-2 p-6 pb-0 text-center">
        <span className="tabular mx-auto font-mono text-[11px] tracking-[0.2em] text-zinc-500">
          STEP {step}
        </span>
        <h3 className="font-display text-xl font-medium tracking-tight text-white">{title}</h3>
        <p className="text-muted-foreground mx-auto max-w-[16rem] text-sm leading-relaxed">
          {description}
        </p>
      </div>
      <div
        className="relative mt-6 flex flex-1 flex-col justify-end"
        aria-hidden={interactive ? undefined : true}
      >
        {children}
      </div>
    </li>
  );
}

/* ------------------------------------------------------------------ */
/* Step visuals                                                        */
/* ------------------------------------------------------------------ */

function CreateAccountMock(): ReactElement {
  return (
    <div className="mx-5 mb-5 flex flex-col gap-3 rounded-2xl border border-white/[0.05] bg-white/[0.015] p-4">
      <div className="flex items-center gap-2">
        <span className="neu-sm flex size-7 items-center justify-center rounded-lg">
          <Mail className="size-3.5 text-zinc-300" />
        </span>
        <span className="text-xs font-medium text-zinc-200">Sign in with email</span>
      </div>
      <div>
        <span className="mb-1.5 block text-[10px] tracking-[0.12em] text-zinc-500 uppercase">
          Email address
        </span>
        <div className="neu-inset flex h-9 items-center rounded-lg px-3 text-xs text-zinc-200">
          satoshi@cryptocfd.io
          <span className="animate-pulse-soft ml-px h-3.5 w-px bg-white" />
        </div>
      </div>
      <div className="flex h-9 items-center justify-center rounded-full bg-white text-xs font-medium text-black shadow-[0_8px_24px_-8px_rgb(255_255_255/0.35)]">
        Continue with email
      </div>
      <div className="flex items-center justify-center gap-1.5 text-[11px] text-zinc-400">
        <span className="bg-profit/15 text-profit flex size-4 items-center justify-center rounded-full">
          <Check className="size-2.5" strokeWidth={3} />
        </span>
        Magic link sent · no password needed
      </div>
    </div>
  );
}

const TXNS = [
  { label: 'Demo credit', sub: 'Welcome bonus', amount: '+$5,000.00', icon: Gift },
  { label: 'USDT deposit', sub: 'TRC-20 · confirmed', amount: '+$4,250.00', icon: ArrowDownLeft },
  { label: 'USDT deposit', sub: 'ERC-20 · confirmed', amount: '+$750.00', icon: ArrowDownLeft },
] as const;

function FundWalletMock(): ReactElement {
  return (
    <div className="mx-5 flex flex-col gap-3">
      <div className="neu rounded-2xl p-4 text-left">
        <p className="text-[10px] tracking-[0.12em] text-zinc-500 uppercase">Available balance</p>
        <p className="font-display tabular mt-1 text-2xl font-medium tracking-tight text-white">
          $10,000<span className="text-zinc-500">.00</span>
        </p>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/[0.05]">
          <div className="h-full w-[72%] rounded-full bg-gradient-to-r from-zinc-500 to-white" />
        </div>
        <div className="mt-1.5 flex justify-between text-[10px] text-zinc-500">
          <span>Free margin 72%</span>
          <span>Used 28%</span>
        </div>
      </div>
      <ul className="mask-fade-b flex flex-col pb-4">
        {TXNS.map(({ label, sub, amount, icon: Icon }, i) => (
          <li
            key={`${label}-${i}`}
            className="border-hairline flex items-center gap-3 border-b py-2.5 text-left last:border-b-0"
          >
            <span className="neu-sm flex size-7 shrink-0 items-center justify-center rounded-full">
              <Icon className="size-3.5 text-zinc-300" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-xs text-zinc-200">{label}</span>
              <span className="block truncate text-[10px] text-zinc-500">{sub}</span>
            </span>
            <span className="text-profit tabular font-mono text-[11px]">{amount}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

const MARKETS = [
  { sym: 'BTC', price: '97,412.80', chg: '+2.41%', up: true },
  { sym: 'ETH', price: '3,642.15', chg: '+1.86%', up: true },
  { sym: 'SOL', price: '241.07', chg: '+5.12%', up: true },
  { sym: 'BNB', price: '658.30', chg: '-0.74%', up: false },
  { sym: 'XRP', price: '1.4382', chg: '-2.35%', up: false },
] as const;

function PickMarketMock(): ReactElement {
  return (
    <div className="flex flex-col pb-2">
      <div className="neu-inset mx-5 mb-2 flex h-9 items-center gap-2 rounded-full px-3 text-xs text-zinc-500">
        <Search className="size-3.5" />
        Search 100+ pairs
      </div>
      <ul className="mask-fade-b flex flex-col">
        {MARKETS.map((m) => {
          const active = m.sym === 'SOL';
          return (
            <li
              key={m.sym}
              className={cn(
                'relative flex items-center gap-3 py-2.5 pr-5 pl-5 text-left transition-colors',
                active
                  ? 'ml-3 rounded-l-xl bg-gradient-to-r from-white/[0.09] to-white/[0.04] shadow-[inset_0_1px_0_rgb(255_255_255/0.08)]'
                  : 'mx-0',
              )}
            >
              {active ? (
                <span className="absolute inset-y-2 left-0 w-0.5 rounded-full bg-white" />
              ) : null}
              <CoinGlyph sym={m.sym} />
              <span className="min-w-0 flex-1">
                <span className={cn('block text-xs', active ? 'text-white' : 'text-zinc-300')}>
                  {m.sym}
                  <span className="text-zinc-500">/USDT</span>
                </span>
                <span className="tabular block font-mono text-[10px] text-zinc-500">{m.price}</span>
              </span>
              <span
                className={cn(
                  'tabular rounded-full px-1.5 py-0.5 font-mono text-[10px]',
                  m.up ? 'bg-profit/10 text-profit' : 'bg-loss/10 text-loss',
                )}
              >
                {m.chg}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function PlaceTradeMock(): ReactElement {
  const [side, setSide] = useState<'buy' | 'sell'>('buy');
  const isBuy = side === 'buy';

  return (
    <div className="mx-5 mb-5 flex flex-col gap-3">
      <div
        role="group"
        aria-label="Order side (demo)"
        className="neu-inset grid grid-cols-2 rounded-full p-1"
      >
        {(['buy', 'sell'] as const).map((s) => {
          const active = side === s;
          return (
            <button
              key={s}
              type="button"
              aria-pressed={active}
              onClick={() => setSide(s)}
              className={cn(
                'h-8 rounded-full text-xs font-medium capitalize transition-all duration-200 focus-visible:ring-2 focus-visible:ring-white/30 focus-visible:outline-none',
                active
                  ? cn('neu-sm', s === 'buy' ? 'text-profit' : 'text-loss')
                  : 'text-zinc-500 hover:text-zinc-300',
              )}
            >
              {s === 'buy' ? 'Buy / Long' : 'Sell / Short'}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-2 gap-2 text-left" aria-hidden="true">
        <div className="neu-inset rounded-xl px-3 py-2">
          <span className="block text-[9px] tracking-[0.12em] text-zinc-500 uppercase">Qty</span>
          <span className="tabular font-mono text-xs text-zinc-100">0.25 BTC</span>
        </div>
        <div className="neu-inset rounded-xl px-3 py-2">
          <span className="block text-[9px] tracking-[0.12em] text-zinc-500 uppercase">
            Leverage
          </span>
          <span className="tabular font-mono text-xs text-zinc-100">20x</span>
        </div>
      </div>

      {/* terminal */}
      <div
        className="overflow-hidden rounded-xl border border-white/[0.06] bg-black/60 text-left"
        aria-hidden="true"
      >
        <div className="flex items-center gap-1.5 border-b border-white/[0.05] px-3 py-2">
          <span className="size-1.5 rounded-full bg-zinc-700" />
          <span className="size-1.5 rounded-full bg-zinc-700" />
          <span className="size-1.5 rounded-full bg-zinc-700" />
          <span className="ml-auto font-mono text-[9px] text-zinc-600">POST /trade/create</span>
        </div>
        <pre className="tabular overflow-hidden px-3 py-2.5 font-mono text-[10.5px] leading-[1.55] text-zinc-400">
          <span className="text-zinc-600">{'{'}</span>
          {'\n  '}
          <span className="text-zinc-300">&quot;symbol&quot;</span>: &quot;BTCUSDT&quot;,
          {'\n  '}
          <span className="text-zinc-300">&quot;type&quot;</span>:{' '}
          <span className={isBuy ? 'text-profit' : 'text-loss'}>&quot;{side}&quot;</span>,{'\n  '}
          <span className="text-zinc-300">&quot;quantity&quot;</span>: 0.25,
          {'\n  '}
          <span className="text-zinc-300">&quot;leverage&quot;</span>: 20,
          {'\n  '}
          <span className="text-zinc-300">&quot;stopLoss&quot;</span>: {isBuy ? '95000' : '99800'}
          {'\n'}
          <span className="text-zinc-600">{'}'}</span>
          {'\n'}
          <span className="text-profit">✓ filled</span>
          <span className="text-zinc-600"> · 4ms · #a91f…</span>
        </pre>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Section                                                             */
/* ------------------------------------------------------------------ */

export function HowItWorksSection(): ReactElement {
  return (
    <section id="how-it-works" className="relative scroll-mt-24 py-24 md:py-32">
      <Container>
        <SectionHeading
          eyebrow="Create · Fund · Pick · Trade"
          title="How it works"
          description="From email to your first filled order in under a minute. No KYC queues, no wallet set-up."
        />

        <ol className="mt-14 grid gap-4 sm:grid-cols-2 md:mt-16 lg:grid-cols-4">
          <StepCard
            step="01"
            title="Create account"
            description="Drop your email and we send a one-tap magic link."
          >
            <CreateAccountMock />
          </StepCard>
          <StepCard
            step="02"
            title="Fund wallet"
            description="Start with demo credit or top up in USDT."
          >
            <FundWalletMock />
          </StepCard>
          <StepCard
            step="03"
            title="Pick a market"
            description="Browse 100+ live crypto pairs, streamed tick by tick."
          >
            <PickMarketMock />
          </StepCard>
          <StepCard
            step="04"
            title="Place a trade"
            description="Go long or short with leverage, TP and SL in one ticket."
            interactive
          >
            <PlaceTradeMock />
          </StepCard>
        </ol>
      </Container>
    </section>
  );
}

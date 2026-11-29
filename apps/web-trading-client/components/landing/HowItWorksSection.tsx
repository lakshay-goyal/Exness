'use client';

import { ArrowDownLeft, Check, Gift, Inbox, Mail, Search } from 'lucide-react';
import type { ReactElement, ReactNode } from 'react';
import { useState } from 'react';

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

function CoinGlyph({ sym }: { sym: string }): ReactElement {
  const coin = COINS[sym] ?? { color: '#a1a1aa', glyph: sym.charAt(0) };
  return (
    <span
      aria-hidden="true"
      className="flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold"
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

/** Deterministic little sparkline so SSR and client markup match. */
function sparkPath(seed: number, up: boolean, w = 64, h = 22, n = 14): string {
  let s = seed;
  const rand = (): number => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
  const pts: string[] = [];
  for (let i = 0; i < n; i++) {
    const trend = up ? 1 - i / (n - 1) : i / (n - 1);
    const y = 3 + trend * (h - 8) + (rand() - 0.5) * 7;
    pts.push(`${((i / (n - 1)) * w).toFixed(1)},${Math.max(1, Math.min(h - 1, y)).toFixed(1)}`);
  }
  return `M${pts.join(' L')}`;
}

function Label({ children }: { children: ReactNode }): ReactElement {
  return (
    <span className="block text-[10px] tracking-[0.14em] text-zinc-500 uppercase">{children}</span>
  );
}

const TOTAL_STEPS = 4;

function StepCard({
  step,
  title,
  description,
  interactive = false,
  children,
}: {
  step: number;
  title: string;
  description: string;
  /** When true the visual contains real controls, so it is not hidden from AT. */
  interactive?: boolean;
  children: ReactNode;
}): ReactElement {
  const num = String(step).padStart(2, '0');
  return (
    <li className="surface surface-hover group relative flex flex-col overflow-hidden rounded-3xl hover:-translate-y-0.5">
      {/* top lit edge on hover */}
      <span
        aria-hidden="true"
        className="absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100"
      />
      {/* oversized ghost numeral */}
      <span
        aria-hidden="true"
        className="font-display pointer-events-none absolute -top-6 right-4 text-[9rem] leading-none font-semibold tracking-[-0.06em] text-transparent select-none md:text-[11rem]"
        style={{ WebkitTextStroke: '1px rgb(255 255 255 / 0.06)' }}
      >
        {num}
      </span>

      <div className="relative flex flex-col gap-3 p-6 pb-0 md:p-8 md:pb-0">
        <div className="flex items-center gap-3">
          <span className="neu-sm tabular flex h-7 items-center rounded-full px-2.5 font-mono text-[11px] tracking-[0.14em] text-zinc-200">
            STEP {num}
          </span>
          {/* progress through the flow */}
          <span className="flex gap-1" aria-hidden="true">
            {Array.from({ length: TOTAL_STEPS }, (_, i) => (
              <span
                key={i}
                className={cn('h-1 w-5 rounded-full', i < step ? 'bg-white/70' : 'bg-white/[0.08]')}
              />
            ))}
          </span>
        </div>
        <h3 className="font-display mt-1 text-2xl font-medium tracking-tight text-white md:text-[1.75rem]">
          {title}
        </h3>
        <p className="text-muted-foreground max-w-md text-[15px] leading-relaxed text-pretty">
          {description}
        </p>
      </div>

      <div
        className="@container relative mt-8 flex flex-1 flex-col justify-end"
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
    <div className="grid gap-4 px-6 pb-6 md:px-8 md:pb-8 @lg:grid-cols-2">
      {/* sign-in form */}
      <div className="flex flex-col gap-3.5 rounded-2xl border border-white/[0.05] bg-white/[0.015] p-4">
        <div className="flex items-center gap-2.5">
          <span className="neu-sm flex size-8 items-center justify-center rounded-lg">
            <Mail className="size-4 text-zinc-300" />
          </span>
          <span className="text-sm font-medium text-zinc-200">Sign in with email</span>
        </div>
        <div>
          <span className="mb-1.5 block">
            <Label>Email address</Label>
          </span>
          <div className="neu-inset flex h-10 items-center rounded-lg px-3 text-sm text-zinc-200">
            satoshi@cryptocfd.io
            <span className="animate-pulse-soft ml-px h-4 w-px bg-white" />
          </div>
        </div>
        <div className="flex h-10 items-center justify-center rounded-full bg-white text-sm font-medium text-black shadow-[0_8px_24px_-8px_rgb(255_255_255/0.35)]">
          Continue with email
        </div>
      </div>

      {/* inbox preview */}
      <div className="flex flex-col rounded-2xl border border-white/[0.05] bg-black/30 p-4">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-2 text-xs text-zinc-400">
            <Inbox className="size-3.5" />
            Inbox
          </span>
          <span className="font-mono text-[10px] text-zinc-600">now</span>
        </div>
        <div className="mt-3 flex items-start gap-3 rounded-xl bg-white/[0.04] p-3 shadow-[inset_0_1px_0_rgb(255_255_255/0.05)]">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-white text-[11px] font-semibold text-black">
            C
          </span>
          <span className="min-w-0 flex-1">
            <span className="flex items-center justify-between gap-2">
              <span className="truncate text-sm font-medium text-zinc-100">CryptoCFD</span>
              <span className="size-1.5 shrink-0 rounded-full bg-white" />
            </span>
            <span className="block truncate text-xs text-zinc-300">Your sign-in link</span>
            <span className="block truncate text-xs text-zinc-500">
              Tap to sign in. Expires in 10 minutes.
            </span>
          </span>
        </div>
        <div className="mt-auto flex items-center gap-2 pt-4 text-xs text-zinc-400">
          <span className="bg-profit/15 text-profit flex size-4 items-center justify-center rounded-full">
            <Check className="size-2.5" strokeWidth={3} />
          </span>
          Magic link sent · no password needed
        </div>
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
    <div className="grid items-end gap-4 px-6 pb-6 md:px-8 md:pb-8 @lg:grid-cols-[1fr_1.1fr]">
      <div className="neu rounded-2xl p-5 text-left">
        <Label>Available balance</Label>
        <p className="font-display tabular mt-2 text-3xl font-medium tracking-tight text-white">
          $10,000<span className="text-zinc-500">.00</span>
        </p>
        <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/[0.05]">
          <div className="h-full w-[72%] rounded-full bg-gradient-to-r from-zinc-500 to-white" />
        </div>
        <div className="mt-2 flex justify-between text-[11px] text-zinc-500">
          <span>Free margin 72%</span>
          <span>Used 28%</span>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2">
          <span className="flex h-8 items-center justify-center rounded-full bg-white text-xs font-medium text-black">
            Deposit
          </span>
          <span className="neu-sm flex h-8 items-center justify-center rounded-full text-xs text-zinc-300">
            Withdraw
          </span>
        </div>
      </div>
      <div className="rounded-2xl border border-white/[0.05] bg-white/[0.015] px-4 py-2">
        <div className="flex items-center justify-between border-b border-white/[0.05] py-2">
          <Label>Recent activity</Label>
          <span className="font-mono text-[10px] text-zinc-600">USDT</span>
        </div>
        <ul className="flex flex-col">
          {TXNS.map(({ label, sub, amount, icon: Icon }, i) => (
            <li
              key={`${label}-${i}`}
              className="border-hairline flex items-center gap-3 border-b py-3 text-left last:border-b-0"
            >
              <span className="neu-sm flex size-8 shrink-0 items-center justify-center rounded-full">
                <Icon className="size-3.5 text-zinc-300" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm text-zinc-200">{label}</span>
                <span className="block truncate text-[11px] text-zinc-500">{sub}</span>
              </span>
              <span className="text-profit tabular font-mono text-xs">{amount}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

const MARKETS = [
  { sym: 'BTC', price: '97,412.80', chg: '+2.41%', vol: '2.1B', up: true },
  { sym: 'ETH', price: '3,642.15', chg: '+1.86%', vol: '980M', up: true },
  { sym: 'SOL', price: '241.07', chg: '+5.12%', vol: '612M', up: true },
  { sym: 'BNB', price: '658.30', chg: '-0.74%', vol: '204M', up: false },
  { sym: 'XRP', price: '1.4382', chg: '-2.35%', vol: '388M', up: false },
] as const;

const FILTERS = ['All', 'Majors', 'Gainers', 'L1s'] as const;

function PickMarketMock(): ReactElement {
  return (
    <div className="flex flex-col pb-3">
      <div className="flex flex-col gap-3 px-6 md:px-8 @lg:flex-row @lg:items-center">
        <div className="neu-inset flex h-10 flex-1 items-center gap-2 rounded-full px-4 text-sm text-zinc-500">
          <Search className="size-4" />
          Search 100+ pairs
        </div>
        <div className="flex gap-1.5">
          {FILTERS.map((f, i) => (
            <span
              key={f}
              className={cn(
                'flex h-8 items-center rounded-full px-3 text-xs',
                i === 0 ? 'neu-sm text-zinc-100' : 'text-zinc-500',
              )}
            >
              {f}
            </span>
          ))}
        </div>
      </div>

      <div className="mt-4 hidden grid-cols-[1fr_auto_auto] gap-4 px-6 pb-2 font-mono text-[10px] tracking-[0.12em] text-zinc-600 uppercase md:px-8 @md:grid @md:grid-cols-[1fr_4rem_5rem_4.5rem]">
        <span>Pair</span>
        <span className="text-right">24h vol</span>
        <span className="text-center">7d</span>
        <span className="text-right">Change</span>
      </div>
      <ul className="mask-fade-b mt-2 flex flex-col @md:mt-0">
        {MARKETS.map((m, i) => {
          const active = m.sym === 'SOL';
          return (
            <li
              key={m.sym}
              className={cn(
                'relative grid grid-cols-[1fr_auto] items-center gap-4 py-3 pr-6 pl-6 text-left transition-colors md:pr-8 md:pl-8 @md:grid-cols-[1fr_4rem_5rem_4.5rem]',
                active &&
                  'mx-3 rounded-xl bg-gradient-to-r from-white/[0.09] to-white/[0.03] pr-3 pl-3 shadow-[inset_0_1px_0_rgb(255_255_255/0.08)] md:pr-5 md:pl-5',
              )}
            >
              {active ? (
                <span className="absolute inset-y-2.5 left-0 w-0.5 rounded-full bg-white" />
              ) : null}
              <span className="flex min-w-0 items-center gap-3">
                <CoinGlyph sym={m.sym} />
                <span className="min-w-0">
                  <span className={cn('block text-sm', active ? 'text-white' : 'text-zinc-300')}>
                    {m.sym}
                    <span className="text-zinc-500">/USDT</span>
                  </span>
                  <span className="tabular block font-mono text-[11px] text-zinc-500">
                    {m.price}
                  </span>
                </span>
              </span>
              <span className="tabular hidden text-right font-mono text-xs text-zinc-500 @md:block">
                {m.vol}
              </span>
              <svg
                viewBox="0 0 64 22"
                className={cn(
                  'hidden h-6 w-full @md:block',
                  m.up ? 'stroke-profit' : 'stroke-loss',
                )}
                preserveAspectRatio="none"
              >
                <path
                  d={sparkPath(i * 97 + 13, m.up)}
                  fill="none"
                  strokeWidth="1.4"
                  strokeLinejoin="round"
                  vectorEffect="non-scaling-stroke"
                />
              </svg>
              <span
                className={cn(
                  'tabular justify-self-end rounded-full px-2 py-0.5 font-mono text-[11px]',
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
    <div className="grid gap-4 px-6 pb-6 md:px-8 md:pb-8 @lg:grid-cols-2">
      {/* ticket */}
      <div className="flex flex-col gap-3">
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
                  'h-9 rounded-full text-sm font-medium capitalize transition-all duration-200 focus-visible:ring-2 focus-visible:ring-white/30 focus-visible:outline-none',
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
          {[
            { k: 'Qty', v: '0.25 BTC' },
            { k: 'Leverage', v: '20×' },
            { k: 'Take profit', v: isBuy ? '99,800' : '95,000', cls: 'text-profit' },
            { k: 'Stop loss', v: isBuy ? '95,000' : '99,800', cls: 'text-loss' },
          ].map((f) => (
            <div key={f.k} className="neu-inset rounded-xl px-3 py-2.5">
              <Label>{f.k}</Label>
              <span className={cn('tabular mt-0.5 block font-mono text-sm text-zinc-100', f.cls)}>
                {f.v}
              </span>
            </div>
          ))}
        </div>

        <div
          aria-hidden="true"
          className={cn(
            'flex h-10 items-center justify-center rounded-full text-sm font-medium transition-colors duration-300',
            isBuy
              ? 'bg-profit text-black shadow-[0_8px_24px_-10px_var(--profit)]'
              : 'bg-loss text-white shadow-[0_8px_24px_-10px_var(--loss)]',
          )}
        >
          {isBuy ? 'Open long · 0.25 BTC' : 'Open short · 0.25 BTC'}
        </div>
      </div>

      {/* terminal */}
      <div
        className="flex flex-col overflow-hidden rounded-xl border border-white/[0.06] bg-black/60 text-left"
        aria-hidden="true"
      >
        <div className="flex items-center gap-1.5 border-b border-white/[0.05] px-3 py-2.5">
          <span className="size-2 rounded-full bg-zinc-700" />
          <span className="size-2 rounded-full bg-zinc-700" />
          <span className="size-2 rounded-full bg-zinc-700" />
          <span className="ml-auto font-mono text-[10px] text-zinc-600">POST /trade/create</span>
        </div>
        <pre className="tabular flex-1 overflow-hidden px-4 py-3 font-mono text-xs leading-[1.65] text-zinc-400">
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
          <span className="text-zinc-300">&quot;takeProfit&quot;</span>: {isBuy ? '99800' : '95000'}
          ,{'\n  '}
          <span className="text-zinc-300">&quot;stopLoss&quot;</span>: {isBuy ? '95000' : '99800'}
          {'\n'}
          <span className="text-zinc-600">{'}'}</span>
        </pre>
        <div className="flex items-center gap-2 border-t border-white/[0.05] px-4 py-2.5 font-mono text-xs">
          <span className="text-profit">✓ filled</span>
          <span className="text-zinc-600">· 4ms · #a91f…</span>
        </div>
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
      <Container className="max-w-7xl">
        <SectionHeading
          eyebrow="Create · Fund · Pick · Trade"
          title="How it works"
          description="From email to your first filled order in under a minute. No KYC queues, no wallet set-up."
        />

        <ol className="mt-14 grid gap-4 md:mt-20 lg:grid-cols-2 lg:gap-5">
          <StepCard
            step={1}
            title="Create account"
            description="Drop your email and we send a one-tap magic link. No passwords to forget."
          >
            <CreateAccountMock />
          </StepCard>
          <StepCard
            step={2}
            title="Fund wallet"
            description="Start with $5,000 demo credit or top up in USDT over TRC-20 or ERC-20."
          >
            <FundWalletMock />
          </StepCard>
          <StepCard
            step={3}
            title="Pick a market"
            description="Browse 100+ live crypto pairs, streamed tick by tick from Binance."
          >
            <PickMarketMock />
          </StepCard>
          <StepCard
            step={4}
            title="Place a trade"
            description="Go long or short with leverage — take-profit and stop-loss in the same ticket."
            interactive
          >
            <PlaceTradeMock />
          </StepCard>
        </ol>
      </Container>
    </section>
  );
}

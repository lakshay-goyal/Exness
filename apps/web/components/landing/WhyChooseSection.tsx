import type { LucideIcon } from 'lucide-react';
import { Activity, Globe, Scale, ShieldCheck, Zap } from 'lucide-react';
import type { ReactElement, ReactNode } from 'react';

import { Container, SectionHeading } from '@/components/shared/primitives';
import { cn } from '@/lib/utils';

const MOTION_CSS = `
@keyframes wc-bar {
  from { transform: scaleY(0.15); opacity: 0.2; }
  to { transform: scaleY(1); opacity: 1; }
}
.wc-bar { transform-origin: bottom; animation: wc-bar 0.9s cubic-bezier(0.22, 1, 0.36, 1) both; }
@keyframes wc-draw { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
.wc-draw { stroke-dasharray: 1; animation: wc-draw 2.4s cubic-bezier(0.22, 1, 0.36, 1) both; }
@keyframes wc-hour { 0%, 100% { opacity: 0.55; } 50% { opacity: 1; } }
.wc-hour { animation: wc-hour 2.4s ease-in-out infinite; }
`;

/* ------------------------------------------------------------------ */
/* Card shell                                                          */
/* ------------------------------------------------------------------ */

function FeatureCard({
  icon: Icon,
  title,
  metric,
  metricNote,
  description,
  className,
  children,
}: {
  icon: LucideIcon;
  title: string;
  metric: ReactNode;
  metricNote: string;
  description: string;
  className?: string;
  children: ReactNode;
}): ReactElement {
  return (
    <li
      className={cn(
        'surface surface-hover group relative flex flex-col overflow-hidden rounded-3xl p-6 hover:-translate-y-0.5 md:p-8',
        className,
      )}
    >
      {/* top lit edge on hover */}
      <span
        aria-hidden="true"
        className="absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100"
      />
      {/* soft corner glow */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 size-56 rounded-full bg-white/[0.03] blur-3xl transition-colors duration-500 group-hover:bg-white/[0.06]"
      />

      <div className="relative flex items-center gap-3">
        <span className="neu-sm flex size-9 items-center justify-center rounded-xl text-zinc-300 transition-colors duration-300 group-hover:text-white">
          <Icon className="size-4" strokeWidth={1.7} aria-hidden="true" />
        </span>
        <h3 className="font-display text-[15px] font-medium tracking-tight text-zinc-100">
          {title}
        </h3>
      </div>

      <div className="relative mt-7 flex items-baseline gap-3">
        <span className="font-display text-gradient tabular text-5xl leading-none font-medium tracking-[-0.04em] md:text-6xl">
          {metric}
        </span>
        <span className="font-mono text-[11px] tracking-[0.14em] text-zinc-500 uppercase">
          {metricNote}
        </span>
      </div>
      <p className="text-muted-foreground relative mt-3 max-w-sm text-sm leading-relaxed text-pretty">
        {description}
      </p>

      <div className="relative mt-8 flex flex-1 flex-col justify-end" aria-hidden="true">
        {children}
      </div>
    </li>
  );
}

/* ------------------------------------------------------------------ */
/* Visuals                                                             */
/* ------------------------------------------------------------------ */

const LATENCY = [6, 12, 24, 42, 68, 90, 100, 86, 66, 48, 34, 25, 18, 13, 10, 7, 5, 4, 3, 2, 2, 1];
const P50_INDEX = 6;

function LatencyVisual(): ReactElement {
  return (
    <div className="neu-inset rounded-2xl p-4 pb-3">
      <div className="mb-3 flex items-center justify-between font-mono text-[10px] tracking-[0.12em] text-zinc-500 uppercase">
        <span className="flex items-center gap-1.5">
          <span className="bg-profit animate-pulse-soft size-1.5 rounded-full" />
          Fill latency<span className="hidden sm:inline"> · last 10k orders</span>
        </span>
        <span className="text-zinc-400">p99 9.1ms</span>
      </div>
      <div className="relative flex h-28 items-end gap-[3px]">
        {LATENCY.map((h, i) => (
          <span
            key={i}
            className={cn(
              'wc-bar flex-1 rounded-t-[3px] transition-colors duration-300',
              i === P50_INDEX
                ? 'bg-gradient-to-t from-zinc-300 to-white'
                : i < 12
                  ? 'bg-gradient-to-t from-white/[0.06] to-white/25 group-hover:to-white/35'
                  : 'bg-white/[0.07]',
            )}
            style={{ height: `${h}%`, animationDelay: `${i * 35}ms` }}
          />
        ))}
        {/* p50 marker */}
        <span
          className="absolute -top-1 flex -translate-x-1/2 flex-col items-center"
          style={{ left: `${((P50_INDEX + 0.5) / LATENCY.length) * 100}%` }}
        >
          <span className="rounded-md bg-white px-1.5 py-0.5 font-mono text-[10px] font-medium text-black shadow-[0_6px_16px_-6px_rgb(255_255_255/0.5)]">
            p50 4.2ms
          </span>
        </span>
      </div>
      <div className="mt-2 flex justify-between border-t border-white/[0.05] pt-2 font-mono text-[10px] text-zinc-600">
        <span>0ms</span>
        <span>5ms</span>
        <span>10ms</span>
        <span>15ms</span>
      </div>
    </div>
  );
}

const LEVER_TICKS = [1, 10, 25, 50, 75, 100];

function LeverageVisual(): ReactElement {
  return (
    <div className="flex flex-col gap-4">
      <div className="neu-inset rounded-2xl px-5 pt-5 pb-4">
        <div className="relative h-2 rounded-full bg-black/40">
          <div className="absolute inset-y-0 left-0 w-full rounded-full bg-gradient-to-r from-zinc-700 via-zinc-400 to-white" />
          <span className="neu-sm absolute top-1/2 right-0 size-5 translate-x-1/3 -translate-y-1/2 rounded-full">
            <span className="absolute inset-[5px] rounded-full bg-white/80" />
          </span>
        </div>
        <div className="relative mt-3 h-4 font-mono text-[10px] text-zinc-500">
          {LEVER_TICKS.map((t) => (
            <span
              key={t}
              className={cn('absolute -translate-x-1/2', t === 100 && 'text-zinc-200')}
              style={{ left: `${((t - 1) / 99) * 100}%` }}
            >
              {t}×
            </span>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-3 gap-2">
        {[
          { k: 'Margin', v: '$250' },
          { k: 'Position', v: '$25,000' },
          { k: 'Mode', v: 'Isolated' },
        ].map((s) => (
          <div
            key={s.k}
            className="rounded-xl border border-white/[0.05] bg-white/[0.015] px-3 py-2.5"
          >
            <span className="block text-[10px] tracking-[0.12em] text-zinc-500 uppercase">
              {s.k}
            </span>
            <span className="tabular mt-0.5 block font-mono text-sm text-zinc-100">{s.v}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

const TICK_PATH =
  'M0,58 L14,54 L26,57 L38,48 L52,51 L64,42 L78,46 L90,36 L104,40 L116,30 L130,34 L142,26 L156,31 L168,22 L182,25 L194,16 L208,20 L220,12 L232,15 L240,10';

function RealtimeVisual(): ReactElement {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between text-xs">
        <span className="text-zinc-300">
          BTC<span className="text-zinc-600">/USDT</span>
        </span>
        <span className="flex items-center gap-2">
          <span className="tabular font-mono text-zinc-100">97,412.80</span>
          <span className="bg-profit/10 text-profit tabular rounded-full px-1.5 py-0.5 font-mono text-[10px]">
            +2.41%
          </span>
        </span>
      </div>
      <div className="relative">
        <svg
          viewBox="0 0 240 70"
          className="h-24 w-full overflow-visible"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="wc-rt-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" style={{ stopColor: 'var(--profit)' }} stopOpacity="0.22" />
              <stop offset="100%" style={{ stopColor: 'var(--profit)' }} stopOpacity="0" />
            </linearGradient>
          </defs>
          {[18, 36, 54].map((y) => (
            <line
              key={y}
              x1="0"
              x2="240"
              y1={y}
              y2={y}
              stroke="rgb(255 255 255 / 0.04)"
              strokeDasharray="2 4"
            />
          ))}
          <path d={`${TICK_PATH} L240,70 L0,70 Z`} fill="url(#wc-rt-fill)" />
          <path
            d={TICK_PATH}
            pathLength={1}
            fill="none"
            className="wc-draw stroke-profit"
            strokeWidth="1.5"
            vectorEffect="non-scaling-stroke"
            strokeLinejoin="round"
          />
        </svg>
        <span className="absolute top-[14%] right-0 flex size-2.5 translate-x-1/2 items-center justify-center">
          <span className="bg-profit/60 absolute inline-flex size-full animate-ping rounded-full" />
          <span className="bg-profit relative inline-flex size-1.5 rounded-full" />
        </span>
      </div>
      <div className="flex justify-between font-mono text-[10px] text-zinc-600">
        <span>Binance WS</span>
        <span>~120ms tick</span>
      </div>
    </div>
  );
}

function RiskVisual(): ReactElement {
  const rows = [
    {
      label: 'TP',
      price: '99,800',
      y: 14,
      cls: 'text-profit bg-profit/10',
      stroke: 'var(--profit)',
    },
    {
      label: 'Entry',
      price: '97,400',
      y: 44,
      cls: 'text-zinc-300 bg-white/[0.06]',
      stroke: 'rgb(255 255 255 / 0.25)',
    },
    { label: 'SL', price: '95,000', y: 74, cls: 'text-loss bg-loss/10', stroke: 'var(--loss)' },
  ];
  return (
    <div className="relative h-[8.5rem]">
      <svg
        viewBox="0 0 240 88"
        className="absolute inset-0 h-full w-full"
        preserveAspectRatio="none"
      >
        {rows.map((r) => (
          <line
            key={r.label}
            x1="0"
            x2="240"
            y1={r.y}
            y2={r.y}
            style={{ stroke: r.stroke }}
            strokeOpacity="0.6"
            strokeDasharray="3 4"
            vectorEffect="non-scaling-stroke"
          />
        ))}
        <path
          d="M0,52 L18,47 L32,50 L46,44 L60,46 L76,38 L92,41 L106,33 L120,36 L136,28 L150,30 L164,22 L178,25 L192,18 L206,20 L220,15"
          pathLength={1}
          fill="none"
          stroke="rgb(255 255 255 / 0.85)"
          strokeWidth="1.5"
          vectorEffect="non-scaling-stroke"
          strokeLinejoin="round"
          className="wc-draw"
        />
      </svg>
      {rows.map((r) => (
        <span
          key={r.label}
          className={cn(
            'tabular absolute right-0 -translate-y-1/2 rounded-md px-1.5 py-0.5 font-mono text-[10px] backdrop-blur-sm',
            r.cls,
          )}
          style={{ top: `${(r.y / 88) * 100}%` }}
        >
          {r.label} {r.price}
        </span>
      ))}
    </div>
  );
}

const DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const NOW_HOUR = 14;

function AlwaysOnVisual(): ReactElement {
  return (
    <div className="flex flex-col gap-4">
      <div>
        <div className="flex h-10 gap-[3px]">
          {Array.from({ length: 24 }, (_, h) => (
            <span
              key={h}
              className={cn(
                'flex-1 rounded-[3px]',
                h === NOW_HOUR
                  ? 'wc-hour bg-white shadow-[0_0_12px_rgb(255_255_255/0.45)]'
                  : 'bg-gradient-to-t from-white/[0.05] to-white/[0.16]',
              )}
            />
          ))}
        </div>
        <div className="mt-2 flex justify-between font-mono text-[10px] text-zinc-600">
          <span>00:00</span>
          <span>06:00</span>
          <span>12:00</span>
          <span>18:00</span>
          <span>24:00</span>
        </div>
      </div>
      <div className="flex items-center justify-between rounded-xl border border-white/[0.05] bg-white/[0.015] px-3 py-2">
        <div className="flex gap-1">
          {DAYS.map((d, i) => (
            <span
              key={i}
              className="flex size-6 items-center justify-center rounded-md bg-white/[0.06] font-mono text-[10px] text-zinc-300"
            >
              {d}
            </span>
          ))}
        </div>
        <span className="text-profit flex items-center gap-1.5 font-mono text-[10px] tracking-[0.12em] uppercase">
          <span className="bg-profit size-1.5 rounded-full" />
          Open
        </span>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Section                                                             */
/* ------------------------------------------------------------------ */

export function WhyChooseSection(): ReactElement {
  return (
    <section id="features" className="relative scroll-mt-24 overflow-hidden py-24 md:py-32">
      <style>{MOTION_CSS}</style>

      {/* faint starfield */}
      <div
        aria-hidden="true"
        className="bg-dots mask-radial pointer-events-none absolute inset-0 opacity-50"
      />

      <Container className="relative max-w-7xl">
        {/* glowing arc over the heading */}
        <div className="relative mx-auto max-w-4xl pt-14 md:pt-20">
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-44">
            <div className="absolute top-6 left-1/2 h-28 w-2/3 -translate-x-1/2 rounded-[100%] bg-white/[0.07] blur-3xl" />
            <svg
              viewBox="0 0 800 170"
              preserveAspectRatio="none"
              className="absolute inset-0 h-full w-full overflow-visible"
            >
              <defs>
                <linearGradient id="wc-arc" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#fff" stopOpacity="0" />
                  <stop offset="30%" stopColor="#fff" stopOpacity="0.35" />
                  <stop offset="50%" stopColor="#fff" stopOpacity="0.95" />
                  <stop offset="70%" stopColor="#fff" stopOpacity="0.35" />
                  <stop offset="100%" stopColor="#fff" stopOpacity="0" />
                </linearGradient>
                <linearGradient id="wc-arc-fill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#fff" stopOpacity="0.05" />
                  <stop offset="100%" stopColor="#fff" stopOpacity="0" />
                </linearGradient>
                <filter id="wc-arc-blur" x="-10%" y="-50%" width="120%" height="200%">
                  <feGaussianBlur stdDeviation="6" />
                </filter>
              </defs>
              <path d="M20,170 Q400,-20 780,170 Z" fill="url(#wc-arc-fill)" />
              <path
                d="M20,170 Q400,-20 780,170"
                fill="none"
                stroke="url(#wc-arc)"
                strokeWidth="6"
                filter="url(#wc-arc-blur)"
                opacity="0.6"
              />
              <path
                d="M20,170 Q400,-20 780,170"
                fill="none"
                stroke="url(#wc-arc)"
                strokeWidth="1.2"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
          </div>

          <SectionHeading
            className="relative"
            eyebrow="Why CryptoCFD"
            title="Built for traders who measure in milliseconds"
            description="Everything you need to speculate on crypto price moves — fast execution, deep leverage and guard-rails — without ever touching a wallet."
          />
        </div>

        <ul className="mt-14 grid grid-cols-1 gap-4 md:mt-20 md:grid-cols-2 lg:grid-cols-6 lg:gap-5">
          <FeatureCard
            className="lg:col-span-3"
            icon={Zap}
            title="Low-latency engine"
            metric="<10ms"
            metricNote="order to fill"
            description="Orders are matched in memory, not in a database round-trip — so the price you click is the price you get."
          >
            <LatencyVisual />
          </FeatureCard>

          <FeatureCard
            className="lg:col-span-3"
            icon={Scale}
            title="1:100 leverage"
            metric="100×"
            metricNote="max leverage"
            description="Size up to 100× with isolated margin per position, so one bad trade never drains the rest of your account."
          >
            <LeverageVisual />
          </FeatureCard>

          <FeatureCard
            className="lg:col-span-2"
            icon={Activity}
            title="Real-time prices"
            metric="Live"
            metricNote="tick stream"
            description="Binance ticks streamed straight to your chart and order ticket."
          >
            <RealtimeVisual />
          </FeatureCard>

          <FeatureCard
            className="lg:col-span-2"
            icon={ShieldCheck}
            title="Risk controls"
            metric="TP/SL"
            metricNote="on every ticket"
            description="Set take-profit and stop-loss when you open — the engine closes for you."
          >
            <RiskVisual />
          </FeatureCard>

          <FeatureCard
            className="md:col-span-2 lg:col-span-2"
            icon={Globe}
            title="24/7 markets"
            metric="24/7"
            metricNote="365 days"
            description="Crypto never closes. Neither do we — no weekends, no closing bell."
          >
            <AlwaysOnVisual />
          </FeatureCard>
        </ul>
      </Container>
    </section>
  );
}

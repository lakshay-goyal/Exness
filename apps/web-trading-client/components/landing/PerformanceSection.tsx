'use client';

import { ArrowUpRight, Gauge, Layers, ShieldAlert, Wallet, Zap } from 'lucide-react';
import type { PointerEvent as ReactPointerEvent, ReactElement } from 'react';
import { useEffect, useMemo, useRef, useState } from 'react';

import { monotonePath } from '@/components/dashboard/shared/sparkline-svg-paths';
import { Container, Eyebrow, PillButton } from '@/components/shared/primitives';
import { cn } from '@/lib/utils';

/* ------------------------------------------------------------------
 * Data — orders filled per second over a trading session (dummy).
 * ------------------------------------------------------------------ */
const SERIES: ReadonlyArray<{ label: string; value: number }> = [
  { label: '00:00', value: 4.2 },
  { label: '02:00', value: 4.9 },
  { label: '04:00', value: 4.4 },
  { label: '06:00', value: 6.1 },
  { label: '08:00', value: 7.8 },
  { label: '10:00', value: 7.1 },
  { label: '12:00', value: 9.4 },
  { label: '14:00', value: 10.8 },
  { label: '16:00', value: 9.9 },
  { label: '18:00', value: 11.6 },
  { label: '20:00', value: 12.9 },
  { label: '22:00', value: 12.6 },
];

const VB_W = 600;
const VB_H = 240;
const PAD_TOP = 24;
const PAD_BOTTOM = 16;

function ThroughputChart(): ReactElement {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const [drawn, setDrawn] = useState(false);
  const [active, setActive] = useState<number | null>(null);

  const { points, line, area } = useMemo(() => {
    const values = SERIES.map((s) => s.value);
    const min = Math.min(...values) - 1;
    const max = Math.max(...values) + 1;
    const pts = SERIES.map((s, i) => ({
      x: (i / (SERIES.length - 1)) * VB_W,
      y: PAD_TOP + (1 - (s.value - min) / (max - min)) * (VB_H - PAD_TOP - PAD_BOTTOM),
    }));
    const l = monotonePath(pts);
    return { points: pts, line: l, area: `${l} L${VB_W},${VB_H} L0,${VB_H} Z` };
  }, []);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setDrawn(true);
          io.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const onMove = (e: ReactPointerEvent<HTMLDivElement>): void => {
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    setActive(Math.round(ratio * (SERIES.length - 1)));
  };

  const activePoint = active !== null ? points[active] : undefined;
  const activeDatum = active !== null ? SERIES[active] : undefined;
  const lastPoint = points[points.length - 1] ?? { x: 0, y: 0 };

  return (
    <div
      ref={wrapRef}
      className="relative h-56 w-full touch-none select-none sm:h-64"
      onPointerMove={onMove}
      onPointerDown={onMove}
      onPointerLeave={() => setActive(null)}
      role="img"
      aria-label="Orders filled per second across the trading session, rising from 4.2k to 12.6k"
    >
      {/* horizontal guides */}
      <div className="pointer-events-none absolute inset-0 flex flex-col justify-between py-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="border-hairline w-full border-t border-dashed" />
        ))}
      </div>

      <svg
        viewBox={`0 0 ${VB_W} ${VB_H}`}
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full overflow-visible"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="perf-area" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.22" />
            <stop offset="55%" stopColor="#ffffff" stopOpacity="0.05" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="perf-line" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.35" />
            <stop offset="60%" stopColor="#ffffff" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="1" />
          </linearGradient>
        </defs>
        <path
          d={area}
          fill="url(#perf-area)"
          className="transition-opacity delay-500 duration-1000"
          style={{ opacity: drawn ? 1 : 0 }}
        />
        <path
          d={line}
          fill="none"
          stroke="url(#perf-line)"
          strokeWidth={2}
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          pathLength={1}
          strokeDasharray="1"
          style={{
            strokeDashoffset: drawn ? 0 : 1,
            transition: 'stroke-dashoffset 1.8s cubic-bezier(0.65, 0, 0.35, 1)',
          }}
        />
      </svg>

      {/* resting end-point pulse */}
      <span
        className={cn(
          'pointer-events-none absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white transition-opacity duration-500',
          drawn && active === null ? 'opacity-100 delay-[1600ms]' : 'opacity-0',
        )}
        style={{ left: `${(lastPoint.x / VB_W) * 100}%`, top: `${(lastPoint.y / VB_H) * 100}%` }}
      >
        <span className="absolute inset-0 animate-ping rounded-full bg-white/60" />
      </span>

      {/* hover crosshair + tooltip */}
      {activePoint && activeDatum ? (
        <>
          <span
            className="pointer-events-none absolute top-0 bottom-0 w-px bg-gradient-to-b from-white/40 to-transparent"
            style={{ left: `${(activePoint.x / VB_W) * 100}%` }}
          />
          <span
            className="pointer-events-none absolute size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-black shadow-[0_0_0_4px_rgba(255,255,255,0.12)]"
            style={{
              left: `${(activePoint.x / VB_W) * 100}%`,
              top: `${(activePoint.y / VB_H) * 100}%`,
            }}
          />
          <span
            className="glass pointer-events-none absolute z-10 flex items-center gap-2 rounded-full px-3 py-1.5 text-xs whitespace-nowrap"
            style={{
              left: `${(activePoint.x / VB_W) * 100}%`,
              top: `${(activePoint.y / VB_H) * 100}%`,
              transform: `translate(${active === 0 ? '0%' : active === SERIES.length - 1 ? '-100%' : '-50%'}, calc(-100% - 14px))`,
            }}
          >
            <span className="text-muted-foreground font-mono">{activeDatum.label}</span>
            <span className="tabular font-medium text-white">
              {activeDatum.value.toFixed(1)}k/s
            </span>
          </span>
        </>
      ) : null}
    </div>
  );
}

const FEATURES = [
  {
    icon: Zap,
    title: 'Order dispatch',
    body: 'Orders are pushed onto a Redis stream and acknowledged by the engine in a single hop.',
  },
  {
    icon: ShieldAlert,
    title: 'Liquidation watcher',
    body: 'Every price tick re-checks margin on open positions and closes breaches instantly.',
  },
  {
    icon: Layers,
    title: 'Candle aggregation',
    body: '1m → 1d OHLC candles fetched on demand from the Binance Kline API.',
  },
  {
    icon: Wallet,
    title: 'Balance ledger',
    body: 'Margin and positions settle in one transaction — reloaded on every boot.',
  },
] as const;

export function PerformanceSection(): ReactElement {
  return (
    <section id="performance" className="relative py-24 md:py-32">
      <Container>
        <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
          {/* Copy */}
          <div className="flex flex-col items-start gap-6">
            <Eyebrow icon={<Gauge className="size-3" />}>Performance</Eyebrow>
            <h2 className="font-display text-gradient text-3xl font-medium tracking-[-0.03em] text-balance sm:text-4xl md:text-5xl">
              Execution engineered for every tick
            </h2>
            <p className="text-muted-foreground max-w-md text-base leading-relaxed text-pretty md:text-lg">
              An in-memory matching engine fed by Redis Streams keeps the hot path off the database.
              Prices land, margins are re-evaluated and fills are confirmed before the next candle
              even forms.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <PillButton href="/login">
                Start trading <ArrowUpRight className="size-4" />
              </PillButton>
              <PillButton href="/docs#architecture" variant="ghost">
                How it works
              </PillButton>
            </div>
          </div>

          {/* Chart card */}
          <div className="surface ring-gradient relative overflow-hidden rounded-3xl p-5 sm:p-7">
            <div className="pointer-events-none absolute -top-24 -right-24 size-72 rounded-full bg-white/[0.06] blur-3xl" />
            <div className="relative flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-muted-foreground text-xs font-medium tracking-[0.14em] uppercase">
                  Median fill latency
                </p>
                <p className="font-display tabular mt-2 text-5xl font-medium tracking-[-0.04em] text-white sm:text-6xl">
                  8.4<span className="text-muted-foreground text-3xl sm:text-4xl">ms</span>
                </p>
              </div>
              <div className="flex flex-col items-end gap-2">
                <span className="bg-profit/10 text-profit border-profit/20 inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium">
                  <ArrowUpRight className="size-3" /> 3.1× throughput
                </span>
                <span className="text-muted-foreground font-mono text-[11px] tracking-wider uppercase">
                  Orders / sec · 24h
                </span>
              </div>
            </div>

            <div className="relative mt-8">
              <ThroughputChart />
            </div>

            <div className="text-muted-foreground mt-3 flex justify-between font-mono text-[10px] tracking-wider uppercase">
              <span>00:00</span>
              <span className="hidden sm:inline">06:00</span>
              <span>12:00</span>
              <span className="hidden sm:inline">18:00</span>
              <span>22:00</span>
            </div>

            <div className="border-hairline mt-6 grid grid-cols-3 gap-4 border-t pt-5">
              {[
                ['p99', '21ms'],
                ['Peak', '12.9k/s'],
                ['Uptime', '99.98%'],
              ].map(([k, v]) => (
                <div key={k}>
                  <p className="text-muted-foreground text-[11px] tracking-wider uppercase">{k}</p>
                  <p className="tabular mt-1 text-sm font-medium text-white sm:text-base">{v}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Feature columns */}
        <div className="mt-16 grid gap-x-8 sm:grid-cols-2 md:mt-24 lg:grid-cols-4">
          {FEATURES.map(({ icon: Icon, title, body }) => (
            <div key={title} className="border-hairline-strong border-t pt-6 pb-4">
              <span className="neu-sm flex size-9 items-center justify-center rounded-xl">
                <Icon className="size-4 text-white/80" />
              </span>
              <h3 className="mt-5 text-base font-medium text-white">{title}</h3>
              <p className="text-muted-foreground mt-2 text-sm leading-relaxed">{body}</p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}

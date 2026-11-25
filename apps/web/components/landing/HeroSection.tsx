import type { ReactElement } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CandlestickChart,
  Check,
  History,
  LayoutDashboard,
  Lock,
  Settings,
  Wallet,
} from 'lucide-react';
import { ParticleWave } from '@/components/shared/ParticleWave';
import { Container, Eyebrow, PillButton } from '@/components/shared/primitives';
import { cn } from '@/lib/utils';

/* ------------------------------------------------------------------ */
/* Chart helpers                                                       */
/* ------------------------------------------------------------------ */

type Pt = { x: number; y: number };

/** Monotone cubic (Fritsch–Carlson) → smooth SVG path without overshoot. */
function monotonePath(pts: Pt[]): string {
  const n = pts.length;
  const first = pts[0];
  if (!first || n < 2) return '';
  const dx: number[] = [];
  const m: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    const a = pts[i] ?? first;
    const b = pts[i + 1] ?? a;
    const d = b.x - a.x || 1;
    dx.push(d);
    m.push((b.y - a.y) / d);
  }
  const t: number[] = [m[0] ?? 0];
  for (let i = 1; i < n - 1; i++) {
    const m0 = m[i - 1] ?? 0;
    const m1 = m[i] ?? 0;
    const d0 = dx[i - 1] ?? 1;
    const d1 = dx[i] ?? 1;
    t.push(m0 * m1 <= 0 ? 0 : (3 * (d0 + d1)) / ((2 * d1 + d0) / m0 + (d1 + 2 * d0) / m1));
  }
  t.push(m[n - 2] ?? 0);
  let path = `M${first.x.toFixed(2)},${first.y.toFixed(2)}`;
  for (let i = 0; i < n - 1; i++) {
    const a = pts[i] ?? first;
    const b = pts[i + 1] ?? a;
    const d = dx[i] ?? 1;
    const c1x = a.x + d / 3;
    const c1y = a.y + ((t[i] ?? 0) * d) / 3;
    const c2x = b.x - d / 3;
    const c2y = b.y - ((t[i + 1] ?? 0) * d) / 3;
    path += ` C${c1x.toFixed(2)},${c1y.toFixed(2)} ${c2x.toFixed(2)},${c2y.toFixed(2)} ${b.x.toFixed(2)},${b.y.toFixed(2)}`;
  }
  return path;
}

const EQUITY = [
  92.4, 93.1, 92.6, 94.2, 95.8, 95.1, 96.9, 96.2, 97.8, 99.4, 98.7, 100.9, 102.6, 101.8, 104.1,
  106.3, 105.4, 108.2, 110.6, 109.7, 112.4, 115.1, 114.2, 117.6, 120.3, 119.4, 122.8, 125.6,
];

const CHART_W = 640;
const CHART_H = 220;
const TOOLTIP_INDEX = 20;

function buildChart(): { line: string; area: string; points: Pt[] } {
  const min = Math.min(...EQUITY) - 3;
  const max = Math.max(...EQUITY) + 3;
  const points = EQUITY.map((v, i) => ({
    x: (i / (EQUITY.length - 1)) * CHART_W,
    y: CHART_H - ((v - min) / (max - min)) * CHART_H,
  }));
  const line = monotonePath(points);
  const area = `${line} L${CHART_W},${CHART_H} L0,${CHART_H} Z`;
  return { line, area, points };
}

/* ------------------------------------------------------------------ */
/* Dashboard mock                                                      */
/* ------------------------------------------------------------------ */

const SIDEBAR = [
  { label: 'Overview', icon: LayoutDashboard, active: true },
  { label: 'Trade', icon: CandlestickChart, active: false },
  { label: 'Wallet', icon: Wallet, active: false },
  { label: 'History', icon: History, active: false },
  { label: 'Settings', icon: Settings, active: false },
] as const;

const WATCHLIST = [
  { sym: 'BTC', price: '97,412.80', chg: '+2.41%', up: true },
  { sym: 'ETH', price: '3,642.15', chg: '+1.86%', up: true },
  { sym: 'SOL', price: '241.07', chg: '+5.12%', up: true },
  { sym: 'XRP', price: '1.4382', chg: '-2.35%', up: false },
] as const;

const KPIS = [
  { label: 'Equity', value: '$128,406.52', delta: '+4.82%', tone: 'profit' },
  { label: 'Free margin', value: '$94,180.00', delta: '73.3%', tone: 'muted' },
  { label: 'Open P&L', value: '+$3,912.44', delta: '+3.14%', tone: 'profit' },
  { label: 'Margin level', value: '1,842%', delta: 'Healthy', tone: 'muted' },
] as const;

const POSITIONS = [
  { pair: 'BTC/USDT', side: 'Long', size: '0.250', lev: '20x', pnl: '+$1,284.10', up: true },
  { pair: 'ETH/USDT', side: 'Short', size: '4.000', lev: '10x', pnl: '-$212.60', up: false },
  { pair: 'SOL/USDT', side: 'Long', size: '60.00', lev: '5x', pnl: '+$2,840.94', up: true },
] as const;

function DashboardMock(): ReactElement {
  const { line, area, points } = buildChart();
  const tip = points[TOOLTIP_INDEX] ?? { x: 0, y: 0 };
  const tipLeft = (tip.x / CHART_W) * 100;
  const tipTop = (tip.y / CHART_H) * 100;

  return (
    <div className="bg-surface-1 relative overflow-hidden rounded-[14px] text-left">
      {/* window chrome */}
      <div className="border-hairline flex h-10 items-center gap-3 border-b px-4">
        <div className="flex gap-1.5" aria-hidden="true">
          <span className="size-2.5 rounded-full bg-zinc-700" />
          <span className="size-2.5 rounded-full bg-zinc-700" />
          <span className="size-2.5 rounded-full bg-zinc-700" />
        </div>
        <div className="neu-inset mx-auto flex h-6 items-center gap-1.5 rounded-full px-3 text-[10px] text-zinc-500 sm:px-4">
          <Lock className="size-2.5" aria-hidden="true" />
          app.cryptocfd.io/dashboard
        </div>
        <div className="hidden w-[42px] sm:block" />
      </div>

      <div className="flex">
        {/* sidebar */}
        <aside className="border-hairline hidden w-44 shrink-0 flex-col gap-6 border-r p-3 md:flex">
          <ul className="flex flex-col gap-0.5">
            {SIDEBAR.map(({ label, icon: Icon, active }) => (
              <li
                key={label}
                className={cn(
                  'flex h-8 items-center gap-2.5 rounded-lg px-2.5 text-[11px]',
                  active ? 'neu-sm text-white' : 'text-zinc-500',
                )}
              >
                <Icon className="size-3.5" aria-hidden="true" />
                {label}
              </li>
            ))}
          </ul>
          <div>
            <p className="mb-2 px-2.5 text-[9px] font-medium tracking-[0.14em] text-zinc-600 uppercase">
              Watchlist
            </p>
            <ul className="flex flex-col gap-1">
              {WATCHLIST.map((w) => (
                <li
                  key={w.sym}
                  className="flex items-center justify-between px-2.5 py-1 text-[10px]"
                >
                  <span className="text-zinc-300">{w.sym}</span>
                  <span className="tabular flex flex-col items-end font-mono leading-tight">
                    <span className="text-zinc-400">{w.price}</span>
                    <span className={w.up ? 'text-profit' : 'text-loss'}>{w.chg}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </aside>

        {/* main */}
        <div className="min-w-0 flex-1 p-3 sm:p-5">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-[10px] tracking-[0.14em] text-zinc-500 uppercase">
                Portfolio value
              </p>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="font-display tabular text-xl font-medium tracking-tight text-white sm:text-2xl">
                  $128,406.52
                </span>
                <span className="text-profit bg-profit/10 rounded-full px-1.5 py-0.5 text-[10px] font-medium">
                  +4.82%
                </span>
              </div>
            </div>
            <div className="neu-inset flex rounded-full p-0.5 text-[10px]" aria-hidden="true">
              {['1H', '1D', '1W', '1M', '1Y'].map((r) => (
                <span
                  key={r}
                  className={cn(
                    'rounded-full px-2.5 py-1',
                    r === '1W' ? 'neu-sm text-white' : 'text-zinc-500',
                  )}
                >
                  {r}
                </span>
              ))}
            </div>
          </div>

          {/* KPI row */}
          <div className="mt-4 grid grid-cols-2 gap-2 lg:grid-cols-4">
            {KPIS.map((k, i) => (
              <div
                key={k.label}
                className={cn(
                  'border-hairline rounded-xl border bg-white/[0.015] p-2.5 sm:p-3',
                  i > 1 && 'hidden lg:block',
                )}
              >
                <p className="text-[9px] tracking-[0.12em] text-zinc-500 uppercase">{k.label}</p>
                <p
                  className={cn(
                    'tabular mt-1 font-mono text-xs font-medium sm:text-[13px]',
                    k.label === 'Open P&L' ? 'text-profit' : 'text-zinc-100',
                  )}
                >
                  {k.value}
                </p>
                <p
                  className={cn(
                    'mt-0.5 text-[9px]',
                    k.tone === 'profit' ? 'text-profit/80' : 'text-zinc-500',
                  )}
                >
                  {k.delta}
                </p>
              </div>
            ))}
          </div>

          {/* chart */}
          <div className="border-hairline relative mt-3 rounded-xl border bg-white/[0.01] px-3 pt-8 pb-3 sm:px-4">
            <div className="absolute top-2.5 left-3 flex items-center gap-2 text-[10px] text-zinc-500 sm:left-4">
              <span className="size-1.5 rounded-full bg-white" />
              Equity curve
            </div>
            <div className="relative h-32 sm:h-44">
              <svg
                viewBox={`0 0 ${CHART_W} ${CHART_H}`}
                preserveAspectRatio="none"
                className="absolute inset-0 h-full w-full overflow-visible"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="hero-area" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#ffffff" stopOpacity="0.22" />
                    <stop offset="60%" stopColor="#ffffff" stopOpacity="0.05" />
                    <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
                  </linearGradient>
                  <linearGradient id="hero-line" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#71717a" />
                    <stop offset="70%" stopColor="#f4f4f5" />
                    <stop offset="100%" stopColor="#ffffff" />
                  </linearGradient>
                </defs>
                {[0.25, 0.5, 0.75].map((f) => (
                  <line
                    key={f}
                    x1="0"
                    x2={CHART_W}
                    y1={CHART_H * f}
                    y2={CHART_H * f}
                    stroke="rgb(255 255 255 / 0.05)"
                    strokeDasharray="3 5"
                    vectorEffect="non-scaling-stroke"
                  />
                ))}
                <path d={area} fill="url(#hero-area)" />
                <path
                  d={line}
                  fill="none"
                  stroke="url(#hero-line)"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  vectorEffect="non-scaling-stroke"
                />
                <line
                  x1={tip.x}
                  x2={tip.x}
                  y1={tip.y}
                  y2={CHART_H}
                  stroke="rgb(255 255 255 / 0.25)"
                  strokeDasharray="2 4"
                  vectorEffect="non-scaling-stroke"
                />
              </svg>
              {/* marker + tooltip (HTML so they don't stretch) */}
              <span
                className="absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-[0_0_0_4px_rgb(255_255_255/0.12),0_0_16px_rgb(255_255_255/0.6)]"
                style={{ left: `${tipLeft}%`, top: `${tipTop}%` }}
                aria-hidden="true"
              />
              <div
                className="glass absolute -translate-x-1/2 rounded-full px-2.5 py-1 text-[10px] whitespace-nowrap shadow-lg"
                style={{ left: `${tipLeft}%`, top: `calc(${tipTop}% - 34px)` }}
              >
                <span className="tabular font-mono text-white">$112,404</span>
                <span className="text-profit ml-1.5">+2.4%</span>
              </div>
            </div>
          </div>

          {/* positions */}
          <div className="border-hairline mt-3 hidden overflow-hidden rounded-xl border sm:block">
            <div className="border-hairline grid grid-cols-[1.4fr_1fr_1fr_1fr] border-b px-3 py-2 text-[9px] tracking-[0.12em] text-zinc-600 uppercase">
              <span>Position</span>
              <span>Size</span>
              <span>Leverage</span>
              <span className="text-right">P&amp;L</span>
            </div>
            {POSITIONS.map((p) => (
              <div
                key={p.pair}
                className="border-hairline grid grid-cols-[1.4fr_1fr_1fr_1fr] items-center border-b px-3 py-2 text-[11px] last:border-b-0"
              >
                <span className="flex items-center gap-2 text-zinc-200">
                  <span
                    className={cn(
                      'rounded-full px-1.5 py-px text-[9px] font-medium',
                      p.side === 'Long' ? 'bg-profit/10 text-profit' : 'bg-loss/10 text-loss',
                    )}
                  >
                    {p.side}
                  </span>
                  {p.pair}
                </span>
                <span className="tabular font-mono text-zinc-400">{p.size}</span>
                <span className="tabular font-mono text-zinc-400">{p.lev}</span>
                <span
                  className={cn('tabular text-right font-mono', p.up ? 'text-profit' : 'text-loss')}
                >
                  {p.pnl}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Hero                                                                */
/* ------------------------------------------------------------------ */

const STATS = [
  { value: '$2.4B+', label: 'Daily volume' },
  { value: '50K+', label: 'Active traders' },
  { value: '100+', label: 'Crypto pairs' },
  { value: '1:100', label: 'Max leverage' },
] as const;

export function HeroSection(): ReactElement {
  return (
    <section
      aria-labelledby="hero-title"
      className="relative isolate overflow-hidden pt-32 pb-24 md:pt-40 md:pb-32"
    >
      {/* backdrop */}
      <div aria-hidden="true" className="absolute inset-x-0 top-0 -z-10 h-[100svh] min-h-[640px]">
        <div className="mask-fade-b absolute inset-0">
          <ParticleWave
            center={0.6}
            amplitude={0.15}
            density={1.6}
            intensity={1.3}
            guides={false}
          />
        </div>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_55%_at_50%_38%,var(--background)_20%,transparent_75%)]" />
        <div className="absolute top-[-12rem] left-1/2 h-[28rem] w-[min(56rem,120vw)] -translate-x-1/2 rounded-full bg-white/[0.06] blur-[120px]" />
      </div>

      <Container className="flex flex-col items-center text-center">
        <div className="animate-fade-up">
          <Eyebrow
            icon={
              <span className="relative flex size-1.5">
                <span className="bg-profit animate-pulse-soft absolute inset-0 rounded-full" />
                <span className="bg-profit relative size-1.5 rounded-full shadow-[0_0_8px_var(--profit)]" />
              </span>
            }
          >
            v1 engine live · sub-10ms execution
          </Eyebrow>
        </div>

        <h1
          id="hero-title"
          className="font-display text-gradient animate-fade-up mt-6 max-w-4xl text-[2.6rem] leading-[1.02] font-medium tracking-[-0.045em] text-balance sm:text-6xl md:text-7xl lg:text-[5.25rem]"
          style={{ animationDelay: '80ms' }}
        >
          Trade crypto CFDs at the speed of the order book
        </h1>

        <p
          className="text-muted-foreground animate-fade-up mt-6 max-w-xl text-base leading-relaxed text-pretty md:text-lg"
          style={{ animationDelay: '160ms' }}
        >
          Go long or short on 100+ crypto pairs with up to 1:100 leverage. An event-driven matching
          engine streams Binance prices straight into your positions — no wallets, no custody, just
          price action.
        </p>

        <div
          className="animate-fade-up mt-9 flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row"
          style={{ animationDelay: '240ms' }}
        >
          <PillButton href="/login" className="h-11 w-full px-6 sm:w-auto">
            Start trading free
            <ArrowRight className="size-4" aria-hidden="true" />
          </PillButton>
          <PillButton href="/docs" variant="ghost" className="h-11 w-full px-6 sm:w-auto">
            <BookOpen className="size-4" aria-hidden="true" />
            Read the docs
          </PillButton>
        </div>

        <dl
          className="animate-fade-up mt-14 grid w-full max-w-3xl grid-cols-2 gap-y-6 sm:grid-cols-4"
          style={{ animationDelay: '320ms' }}
        >
          {STATS.map((s, i) => (
            <div
              key={s.label}
              className={cn(
                'flex flex-col items-center gap-1 px-2',
                i > 0 && 'sm:border-hairline-strong sm:border-l',
                i % 2 === 1 && 'border-hairline-strong border-l sm:border-l',
              )}
            >
              <dt className="sr-only">{s.label}</dt>
              <dd className="font-display tabular text-2xl font-medium tracking-tight text-white md:text-3xl">
                {s.value}
              </dd>
              <dd className="text-muted-foreground text-xs">{s.label}</dd>
            </div>
          ))}
        </dl>

        {/* product mock */}
        <div
          className="animate-fade-up relative mt-16 w-full max-w-5xl md:mt-20"
          style={{ animationDelay: '420ms' }}
        >
          {/* glow behind */}
          <div
            aria-hidden="true"
            className="absolute -inset-x-10 -top-10 h-56 rounded-full bg-white/[0.07] blur-[90px]"
          />

          {/* floating notifications */}
          <div
            aria-hidden="true"
            className="glass animate-float absolute top-[64%] -left-4 z-20 hidden items-center gap-3 rounded-2xl p-3 pr-4 text-left shadow-[0_20px_40px_-12px_rgb(0_0_0/0.8)] lg:flex xl:-left-20"
          >
            <span className="neu-sm text-profit flex size-8 items-center justify-center rounded-full">
              <Check className="size-4" />
            </span>
            <span>
              <span className="block text-xs font-medium text-white">Order filled · 4ms</span>
              <span className="tabular block font-mono text-[11px] text-zinc-400">
                BUY 0.25 BTC @ 97,380.20
              </span>
            </span>
          </div>
          <div
            aria-hidden="true"
            className="glass animate-float absolute top-[54%] -right-4 z-20 hidden items-center gap-3 rounded-2xl p-3 pr-4 text-left shadow-[0_20px_40px_-12px_rgb(0_0_0/0.8)] lg:flex xl:-right-16"
            style={{ animationDelay: '-3s' }}
          >
            <span className="neu-sm flex size-8 items-center justify-center rounded-full text-white">
              <ArrowUpRight className="size-4" />
            </span>
            <span>
              <span className="block text-xs font-medium text-white">Take profit hit</span>
              <span className="text-profit tabular block font-mono text-[11px]">
                SOL/USDT +$2,840.94
              </span>
            </span>
          </div>

          <div className="[perspective:2200px]">
            <div
              className="relative [transform-origin:50%_0%] [transform:rotateX(14deg)] rounded-[20px] p-1.5 sm:p-2"
              style={{
                background:
                  'linear-gradient(180deg, rgb(255 255 255 / 0.10), rgb(255 255 255 / 0.02) 40%, rgb(255 255 255 / 0.01))',
                boxShadow:
                  'inset 0 1px 0 rgb(255 255 255 / 0.14), 0 0 0 1px rgb(255 255 255 / 0.06), 0 40px 120px -40px rgb(255 255 255 / 0.12), 0 50px 100px -30px rgb(0 0 0 / 0.9)',
              }}
            >
              {/* lit top edge */}
              <div
                aria-hidden="true"
                className="absolute inset-x-[15%] -top-px h-px bg-gradient-to-r from-transparent via-white/70 to-transparent"
              />
              <div role="img" aria-label="Preview of the CryptoCFD trading dashboard">
                <DashboardMock />
              </div>
            </div>
          </div>

          {/* fade into page */}
          <div
            aria-hidden="true"
            className="from-background via-background/80 pointer-events-none absolute inset-x-[-2rem] bottom-[-1px] z-10 h-2/5 bg-gradient-to-t to-transparent"
          />
        </div>
      </Container>
    </section>
  );
}

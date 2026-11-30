import { CandlestickChart, History, LayoutDashboard, Lock, Settings, Wallet } from 'lucide-react';
import type { ReactElement } from 'react';

import { cn } from '@/lib/utils';

import { buildChart, CHART_H, CHART_W, TOOLTIP_INDEX } from './equity-chart';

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

export function DashboardMock(): ReactElement {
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

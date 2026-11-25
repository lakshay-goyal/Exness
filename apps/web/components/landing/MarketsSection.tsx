'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import type { ReactElement } from 'react';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { Container, PillButton, SectionHeading } from '@/components/shared/primitives';
import { cn } from '@/lib/utils';

/* ------------------------------------------------------------------ */
/* Data (dummy)                                                        */
/* ------------------------------------------------------------------ */

interface PairSeed {
  sym: string;
  name: string;
  price: number;
  chg: number;
  volume: string;
  decimals: number;
  color: string;
  glyph: string;
}

const PAIRS: ReadonlyArray<PairSeed> = [
  {
    sym: 'BTC',
    name: 'Bitcoin',
    price: 97412.8,
    chg: 2.41,
    volume: '$38.2B',
    decimals: 2,
    color: '#f7931a',
    glyph: '₿',
  },
  {
    sym: 'ETH',
    name: 'Ethereum',
    price: 3642.15,
    chg: 1.86,
    volume: '$19.7B',
    decimals: 2,
    color: '#8c9eff',
    glyph: 'Ξ',
  },
  {
    sym: 'SOL',
    name: 'Solana',
    price: 241.07,
    chg: 5.12,
    volume: '$6.4B',
    decimals: 2,
    color: '#b18cff',
    glyph: 'S',
  },
  {
    sym: 'BNB',
    name: 'BNB',
    price: 658.3,
    chg: -0.74,
    volume: '$2.1B',
    decimals: 2,
    color: '#f3ba2f',
    glyph: 'B',
  },
  {
    sym: 'XRP',
    name: 'XRP',
    price: 1.4382,
    chg: -2.35,
    volume: '$4.8B',
    decimals: 4,
    color: '#d4d4d8',
    glyph: 'X',
  },
  {
    sym: 'DOGE',
    name: 'Dogecoin',
    price: 0.41236,
    chg: 3.08,
    volume: '$3.3B',
    decimals: 5,
    color: '#d8b84a',
    glyph: 'Ð',
  },
  {
    sym: 'ADA',
    name: 'Cardano',
    price: 1.0472,
    chg: -1.42,
    volume: '$1.2B',
    decimals: 4,
    color: '#5b8cff',
    glyph: '₳',
  },
  {
    sym: 'AVAX',
    name: 'Avalanche',
    price: 48.91,
    chg: 0.96,
    volume: '$0.9B',
    decimals: 2,
    color: '#f05454',
    glyph: 'A',
  },
];

const POINTS = 32;

/** Small deterministic PRNG so SSR and first client render match. */
function mulberry32(seed: number): () => number {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function seedSeries(p: PairSeed, seed: number): number[] {
  const rand = mulberry32(seed * 9973 + 17);
  const open = p.price / (1 + p.chg / 100);
  const out: number[] = [];
  let walk = 0;
  for (let i = 0; i < POINTS; i++) {
    const f = i / (POINTS - 1);
    walk += (rand() - 0.5) * 0.6;
    const taper = Math.sin(Math.PI * f);
    out.push(open + (p.price - open) * f + walk * taper * p.price * 0.0045);
  }
  return out;
}

interface Row extends PairSeed {
  open: number;
  live: number;
  series: number[];
  tick: number;
  dir: 'up' | 'down' | null;
}

function initialRows(): Row[] {
  return PAIRS.map((p, i) => ({
    ...p,
    open: p.price / (1 + p.chg / 100),
    live: p.price,
    series: seedSeries(p, i + 1),
    tick: 0,
    dir: null,
  }));
}

function fmtPrice(v: number, d: number): string {
  return v.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
}

/* ------------------------------------------------------------------ */
/* Sparkline                                                           */
/* ------------------------------------------------------------------ */

type Pt = { x: number; y: number };

/** Monotone cubic interpolation → bezier path (smooth, no overshoot). */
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
    path += ` C${(a.x + d / 3).toFixed(2)},${(a.y + ((t[i] ?? 0) * d) / 3).toFixed(2)} ${(b.x - d / 3).toFixed(2)},${(b.y - ((t[i + 1] ?? 0) * d) / 3).toFixed(2)} ${b.x.toFixed(2)},${b.y.toFixed(2)}`;
  }
  return path;
}

const SPARK_W = 128;
const SPARK_H = 36;

function Sparkline({
  id,
  series,
  up,
}: {
  id: string;
  series: number[];
  up: boolean;
}): ReactElement {
  const { line, area, end } = useMemo(() => {
    const min = Math.min(...series);
    const max = Math.max(...series);
    const span = max - min || 1;
    const pts = series.map((v, i) => ({
      x: (i / (series.length - 1)) * SPARK_W,
      y: 3 + (1 - (v - min) / span) * (SPARK_H - 6),
    }));
    const l = monotonePath(pts);
    return {
      line: l,
      area: `${l} L${SPARK_W},${SPARK_H} L0,${SPARK_H} Z`,
      end: pts[pts.length - 1] ?? { x: SPARK_W, y: SPARK_H / 2 },
    };
  }, [series]);
  const color = up ? 'var(--profit)' : 'var(--loss)';
  const gid = `mk-spark-${id}`;

  return (
    <svg
      viewBox={`0 0 ${SPARK_W} ${SPARK_H}`}
      className="h-9 w-32 overflow-visible"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.22" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#${gid})`} />
      <path d={line} fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
      <circle cx={end.x} cy={end.y} r="2.2" fill={color} />
      <circle cx={end.x} cy={end.y} r="5" fill={color} opacity="0.18" />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Section                                                             */
/* ------------------------------------------------------------------ */

type Filter = 'all' | 'gainers' | 'losers';
const TABS: ReadonlyArray<{ id: Filter; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'gainers', label: 'Gainers' },
  { id: 'losers', label: 'Losers' },
];

const FLASH_CSS = `
@keyframes mk-flash-up { from { color: var(--profit); } to { color: #f4f4f5; } }
@keyframes mk-flash-down { from { color: var(--loss); } to { color: #f4f4f5; } }
.mk-flash-up { animation: mk-flash-up 1.2s ease-out both; }
.mk-flash-down { animation: mk-flash-down 1.2s ease-out both; }
`;

export function MarketsSection(): ReactElement {
  const [rows, setRows] = useState<Row[]>(initialRows);
  const [filter, setFilter] = useState<Filter>('all');
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let visible = false;
    const node = sectionRef.current;
    const io = new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting ?? false;
    });
    if (node) io.observe(node);

    const id = window.setInterval(() => {
      if (!visible) return;
      setRows((prev) =>
        prev.map((r) => {
          if (Math.random() > 0.55) return { ...r, dir: null };
          const next = r.live * (1 + (Math.random() - 0.5) * 0.0018);
          return {
            ...r,
            live: next,
            series: [...r.series.slice(1), next],
            tick: r.tick + 1,
            dir: next >= r.live ? 'up' : 'down',
          };
        }),
      );
    }, 1600);

    return () => {
      window.clearInterval(id);
      io.disconnect();
    };
  }, []);

  const visibleRows = useMemo(() => {
    const withChg = rows.map((r) => ({ ...r, change: (r.live / r.open - 1) * 100 }));
    if (filter === 'gainers')
      return withChg.filter((r) => r.change > 0).sort((a, b) => b.change - a.change);
    if (filter === 'losers')
      return withChg.filter((r) => r.change < 0).sort((a, b) => a.change - b.change);
    return withChg;
  }, [rows, filter]);

  return (
    <section ref={sectionRef} id="markets" className="relative scroll-mt-24 py-24 md:py-32">
      <style>{FLASH_CSS}</style>
      <Container>
        <div className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-end">
          <SectionHeading
            align="left"
            eyebrow="Live markets"
            title="Every major pair, one tick away"
            description="Indicative prices streamed from Binance. Go long or short on any of them with up to 1:100 leverage."
          />
          <div
            role="tablist"
            aria-label="Filter markets"
            className="neu-inset flex shrink-0 gap-1 rounded-full p-1"
          >
            {TABS.map((t) => {
              const active = filter === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-controls="markets-table"
                  data-state={active ? 'on' : 'off'}
                  onClick={() => setFilter(t.id)}
                  className={cn(
                    'h-8 rounded-full px-4 text-[13px] font-medium transition-all duration-200 focus-visible:ring-2 focus-visible:ring-white/30 focus-visible:outline-none',
                    active ? 'neu-sm text-white' : 'text-zinc-500 hover:text-zinc-200',
                  )}
                >
                  {t.label}
                </button>
              );
            })}
          </div>
        </div>

        <div
          id="markets-table"
          role="tabpanel"
          className="surface mt-10 overflow-hidden rounded-2xl md:mt-12"
        >
          <table className="w-full table-fixed text-sm sm:table-auto">
            <caption className="sr-only">Crypto CFD markets against USDT</caption>
            <thead>
              <tr className="border-hairline border-b text-[11px] tracking-[0.12em] text-zinc-500 uppercase">
                <th
                  scope="col"
                  className="w-[40%] py-3.5 pr-2 pl-4 text-left font-medium sm:w-auto sm:pl-6"
                >
                  Pair
                </th>
                <th scope="col" className="px-2 py-3.5 text-right font-medium">
                  Price
                </th>
                <th
                  scope="col"
                  className="w-[26%] py-3.5 pr-4 pl-2 text-right font-medium sm:w-auto sm:px-2"
                >
                  24h
                </th>
                <th
                  scope="col"
                  className="hidden px-2 py-3.5 text-center font-medium md:table-cell"
                >
                  Last 24h
                </th>
                <th scope="col" className="hidden px-2 py-3.5 text-right font-medium lg:table-cell">
                  Volume
                </th>
                <th scope="col" className="hidden py-3.5 pr-6 pl-2 sm:table-cell">
                  <span className="sr-only">Action</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {visibleRows.map((r) => {
                const up = r.change >= 0;
                return (
                  <tr
                    key={r.sym}
                    className="border-hairline group border-b transition-colors last:border-b-0 hover:bg-white/[0.02]"
                  >
                    <td className="py-3.5 pr-2 pl-4 sm:pl-6">
                      <div className="flex min-w-0 items-center gap-3">
                        <span
                          aria-hidden="true"
                          className="flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold"
                          style={{
                            color: r.color,
                            background: `color-mix(in srgb, ${r.color} 14%, transparent)`,
                            boxShadow: `inset 0 0 0 1px color-mix(in srgb, ${r.color} 28%, transparent)`,
                          }}
                        >
                          {r.glyph}
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate font-medium text-zinc-100">
                            {r.sym}
                            <span className="text-zinc-500">/USDT</span>
                          </span>
                          <span className="block truncate text-xs text-zinc-500">{r.name}</span>
                        </span>
                      </div>
                    </td>
                    <td className="px-2 py-3.5 text-right">
                      <span
                        key={r.tick}
                        className={cn(
                          'tabular font-mono text-[13px] text-zinc-100',
                          r.tick > 0 && r.dir === 'up' && 'mk-flash-up',
                          r.tick > 0 && r.dir === 'down' && 'mk-flash-down',
                        )}
                      >
                        {fmtPrice(r.live, r.decimals)}
                      </span>
                    </td>
                    <td className="py-3.5 pr-4 pl-2 text-right sm:px-2">
                      <span
                        className={cn(
                          'tabular inline-flex rounded-full px-1.5 py-0.5 font-mono text-xs sm:px-2',
                          up ? 'bg-profit/10 text-profit' : 'bg-loss/10 text-loss',
                        )}
                      >
                        {up ? '+' : ''}
                        {r.change.toFixed(2)}%
                      </span>
                    </td>
                    <td className="hidden px-2 py-2 md:table-cell">
                      <div className="flex justify-center">
                        <Sparkline id={r.sym} series={r.series} up={up} />
                      </div>
                    </td>
                    <td className="tabular hidden px-2 py-3.5 text-right font-mono text-[13px] text-zinc-400 lg:table-cell">
                      {r.volume}
                    </td>
                    <td className="hidden py-3.5 pr-6 pl-2 text-right sm:table-cell">
                      <Link
                        href="/dashboard"
                        aria-label={`Trade ${r.sym}/USDT`}
                        className="neu-sm neu-pressable inline-flex h-8 items-center gap-1 rounded-full px-3.5 text-xs font-medium text-zinc-200 transition-colors hover:text-white focus-visible:ring-2 focus-visible:ring-white/30 focus-visible:outline-none"
                      >
                        Trade
                        <ArrowUpRight
                          className="size-3 transition-transform group-hover:translate-x-px group-hover:-translate-y-px"
                          aria-hidden="true"
                        />
                      </Link>
                    </td>
                  </tr>
                );
              })}
              {visibleRows.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-muted-foreground px-6 py-10 text-center text-sm">
                    No pairs match this filter right now.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>

          <div className="border-hairline flex flex-col items-start justify-between gap-3 border-t px-4 py-4 sm:flex-row sm:items-center sm:px-6">
            <p className="flex items-center gap-2 text-xs text-zinc-500">
              <span className="relative flex size-1.5" aria-hidden="true">
                <span className="bg-profit animate-pulse-soft absolute -inset-1 rounded-full opacity-40" />
                <span className="bg-profit relative size-1.5 rounded-full" />
              </span>
              Streaming indicative prices · demo data
            </p>
            <PillButton href="/dashboard" variant="ghost" className="h-9 px-4 text-[13px]">
              Open trading terminal
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </PillButton>
          </div>
        </div>
      </Container>
    </section>
  );
}

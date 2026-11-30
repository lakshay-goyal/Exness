'use client';

import type {
  Filter,
  Row,
} from '@repo/shared-contracts/web-trading-client/components/landing/MarketsSection';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import Link from 'next/link';
import type { ReactElement } from 'react';
import { useEffect, useMemo, useRef, useState } from 'react';

import { Container, PillButton, SectionHeading } from '@/components/shared/primitives';
import { cn } from '@/lib/utils';

import { fmtPrice, initialRows } from './markets/market-data';
import { Sparkline } from './markets/Sparkline';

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

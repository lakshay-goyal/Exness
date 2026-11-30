'use client';

import { Search } from 'lucide-react';
import type { ReactElement } from 'react';

import { cn } from '@/lib/utils';

import { CoinGlyph } from './CoinGlyph';
import { sparkPath } from './spark-path';

const MARKETS = [
  { sym: 'BTC', price: '97,412.80', chg: '+2.41%', vol: '2.1B', up: true },
  { sym: 'ETH', price: '3,642.15', chg: '+1.86%', vol: '980M', up: true },
  { sym: 'SOL', price: '241.07', chg: '+5.12%', vol: '612M', up: true },
  { sym: 'BNB', price: '658.30', chg: '-0.74%', vol: '204M', up: false },
  { sym: 'XRP', price: '1.4382', chg: '-2.35%', vol: '388M', up: false },
] as const;

const FILTERS = ['All', 'Majors', 'Gainers', 'L1s'] as const;

export function PickMarketMock(): ReactElement {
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

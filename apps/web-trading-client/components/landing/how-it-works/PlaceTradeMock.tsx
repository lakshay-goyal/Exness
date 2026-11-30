'use client';

import type { ReactElement } from 'react';
import { useState } from 'react';

import { cn } from '@/lib/utils';

import { Label } from './StepCard';

export function PlaceTradeMock(): ReactElement {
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

'use client';

import type { ReactElement } from 'react';
import { cx, formatMarketPrice, formatSignedPercent, getMarketCode } from './format';
import { sessionChangePct } from './TickerStrip';
import type { CryptoAsset, PriceHistory } from './types';
import { CoinGlyph, DeltaPill, Sparkline } from './ui';

const accent: Record<string, string> = {
  BTC: 'bg-[#f7931a]',
  ETH: 'bg-[#7b8ff0]',
  SOL: 'bg-[#b45cff]',
};

export function MarketCards({
  assets,
  history,
  selectedSymbol,
  onSelect,
}: {
  assets: CryptoAsset[];
  history: PriceHistory;
  selectedSymbol?: string;
  onSelect: (asset: CryptoAsset) => void;
}): ReactElement {
  if (assets.length === 0) {
    return (
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="surface h-[184px] animate-pulse rounded-2xl opacity-60" />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
      {assets.map((asset) => {
        const pct = sessionChangePct(asset, history);
        const up = (pct ?? 0) >= 0;
        const code = getMarketCode(asset.symbol);
        const selected = asset.symbol === selectedSymbol;
        const samples = history[asset.symbol]?.samples ?? [];
        return (
          <button
            key={asset.symbol}
            type="button"
            onClick={() => onSelect(asset)}
            aria-pressed={selected}
            className={cx(
              'surface surface-hover ring-gradient group relative flex flex-col overflow-hidden rounded-2xl p-5 text-left',
              selected &&
                'border-hairline-strong shadow-[0_0_0_1px_rgba(255,255,255,0.08),0_20px_48px_-20px_rgba(255,255,255,0.12)]',
            )}
          >
            {/* soft brand glow */}
            <span
              className={cx(
                'pointer-events-none absolute -top-16 -left-10 size-40 rounded-full opacity-[0.10] blur-3xl transition-opacity duration-500 group-hover:opacity-20',
                accent[code] ?? 'bg-zinc-400',
              )}
            />
            <div className="relative flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <span className="neu-sm flex size-11 items-center justify-center rounded-xl">
                  <CoinGlyph symbol={asset.symbol} size="sm" />
                </span>
                <div className="min-w-0">
                  <p className="text-muted-foreground font-mono text-[11px]">{code}/USDC</p>
                  <p className="truncate text-sm font-medium text-zinc-100">{asset.name}</p>
                </div>
              </div>
              {selected ? (
                <span className="rounded-full bg-white/[0.06] px-2 py-0.5 text-[10px] font-medium text-zinc-300 ring-1 ring-white/10 ring-inset">
                  Charting
                </span>
              ) : null}
            </div>

            <div className="relative mt-5 flex items-end justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span
                    className={cx('h-6 w-[3px] rounded-full', accent[code] ?? 'bg-zinc-400')}
                    aria-hidden="true"
                  />
                  <p className="tabular truncate font-mono text-2xl font-medium tracking-tight text-zinc-50">
                    {formatMarketPrice(asset.price)}
                  </p>
                </div>
                <div className="mt-2 flex items-center gap-2">
                  <DeltaPill value={pct}>{formatSignedPercent(pct ?? 0)}</DeltaPill>
                  <span className="tabular font-mono text-[10px] text-zinc-500">
                    {formatMarketPrice(asset.bid)} / {formatMarketPrice(asset.ask)}
                  </span>
                </div>
              </div>
            </div>

            <Sparkline
              values={samples}
              positive={up}
              width={240}
              height={56}
              className="relative -mx-5 mt-4 -mb-5 h-14 w-[calc(100%+2.5rem)]"
              showDot={false}
            />
          </button>
        );
      })}
    </div>
  );
}

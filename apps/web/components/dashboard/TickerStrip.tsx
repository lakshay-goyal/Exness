'use client';

import type { ReactElement } from 'react';
import { cx, formatMarketPrice, formatSignedPercent, getMarketCode } from './format';
import type { CryptoAsset, PriceHistory } from './types';
import { CoinGlyph } from './ui';

export const sessionChangePct = (asset: CryptoAsset, history: PriceHistory): number | null => {
  const open = history[asset.symbol]?.open;
  if (!open) return null;
  return ((asset.price - open) / open) * 100;
};

/** Infinite marquee of live prices (pauses on hover). */
export function TickerStrip({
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
      <div className="flex h-11 items-center gap-3 border-b border-white/[0.06] px-6 text-xs text-zinc-500">
        <span className="animate-pulse-soft size-1.5 rounded-full bg-zinc-500" />
        Connecting to live market stream…
      </div>
    );
  }

  // Repeat so one half of the track is always wider than the viewport.
  const repeat = Math.max(2, Math.ceil(10 / assets.length));
  const half = Array.from({ length: repeat }, () => assets).flat();

  const renderItem = (asset: CryptoAsset, key: string, hidden: boolean) => {
    const pct = sessionChangePct(asset, history);
    const up = (pct ?? 0) >= 0;
    return (
      <button
        key={key}
        type="button"
        tabIndex={hidden ? -1 : 0}
        aria-hidden={hidden || undefined}
        onClick={() => onSelect(asset)}
        className={cx(
          'flex shrink-0 items-center gap-2.5 border-r border-white/[0.06] px-5 text-xs transition-colors hover:bg-white/[0.03]',
          selectedSymbol === asset.symbol && 'bg-white/[0.025]',
        )}
      >
        <CoinGlyph symbol={asset.symbol} size="xs" />
        <span className="font-medium text-zinc-300">{getMarketCode(asset.symbol)}/USDC</span>
        <span className="tabular font-mono text-zinc-100">{formatMarketPrice(asset.price)}</span>
        <span className={cx('tabular font-mono', up ? 'text-profit' : 'text-loss')}>
          {formatSignedPercent(pct ?? 0)}
        </span>
      </button>
    );
  };

  return (
    <div className="group mask-fade-x relative h-11 overflow-hidden border-b border-white/[0.06] bg-white/[0.01]">
      <style>{`
        .ticker-track { animation: ticker-x 38s linear infinite; }
        .group:hover .ticker-track { animation-play-state: paused; }
        @keyframes ticker-x { to { transform: translateX(-50%); } }
      `}</style>
      <div className="ticker-track flex h-full w-max items-stretch">
        {half.map((asset, i) => renderItem(asset, `a-${asset.symbol}-${i}`, false))}
        {half.map((asset, i) => renderItem(asset, `b-${asset.symbol}-${i}`, true))}
      </div>
    </div>
  );
}

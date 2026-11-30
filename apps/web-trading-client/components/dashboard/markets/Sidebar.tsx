'use client';

import type { SidebarProps } from '@repo/shared-contracts/web-trading-client/components/dashboard/markets/Sidebar';
import { isSameMarket } from '@repo/trading-client-state';
import { Command, PanelLeft, PanelLeftClose, Search, X } from 'lucide-react';
import type { ReactElement } from 'react';
import { useEffect, useMemo, useRef, useState } from 'react';

import { Logo } from '@/components/shared/primitives';

import {
  cx,
  formatMarketPrice,
  formatSignedCurrency,
  formatSignedPercent,
  getMarketCode,
} from '../shared/format';
import type { CryptoAsset } from '../shared/types';
import { CoinGlyph, LiveDot } from '../shared/ui';
import { MarketDetails } from './MarketDetails';
import { sessionChangePct } from './TickerStrip';

const marketAccent: Record<string, string> = {
  BTC: 'bg-[#f7931a]',
  ETH: 'bg-[#7b8ff0]',
  SOL: 'bg-[#b45cff]',
};

const isTypingTarget = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName));

import { SidebarAccountCard } from './SidebarAccountCard';
import { SidebarNavigation } from './SidebarNavigation';

export function Sidebar({
  collapsed,
  onToggleCollapsed,
  mobileOpen,
  onCloseMobile,
  active,
  onNavigate,
  email,
  onLogout,
  assets,
  history,
  selectedSymbol,
  onSelectAsset,
  positions,
}: SidebarProps): ReactElement {
  const searchRef = useRef<HTMLInputElement | null>(null);
  const [query, setQuery] = useState('');

  const assetsRef = useRef(assets);
  const onSelectRef = useRef(onSelectAsset);
  useEffect(() => {
    assetsRef.current = assets;
    onSelectRef.current = onSelectAsset;
  }, [assets, onSelectAsset]);

  // ⌘K / Ctrl+K focuses market search; 1–9 switch market when not typing.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        if (collapsed && !mobileOpen) onToggleCollapsed();
        setTimeout(() => searchRef.current?.focus(), collapsed ? 320 : 0);
        return;
      }
      if (event.key === 'Escape') {
        onCloseMobile();
        return;
      }
      if (event.metaKey || event.ctrlKey || event.altKey || isTypingTarget(event.target)) return;
      const index = Number.parseInt(event.key, 10) - 1;
      const next = Number.isInteger(index) ? assetsRef.current[index] : undefined;
      if (next) onSelectRef.current(next);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [collapsed, mobileOpen, onCloseMobile, onToggleCollapsed]);

  // On the mobile drawer we always render the expanded variant.
  const isRail = collapsed && !mobileOpen;

  const filteredAssets = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return assets;
    return assets.filter(
      (asset) =>
        getMarketCode(asset.symbol).toLowerCase().includes(q) ||
        asset.name.toLowerCase().includes(q),
    );
  }, [assets, query]);

  const positionsBySymbol = useMemo(() => {
    const map = new Map<string, { count: number; pnl: number }>();
    for (const asset of assets) {
      const mine = positions.filter((p) => isSameMarket(p.symbol, asset.symbol));
      if (mine.length) {
        map.set(asset.symbol, {
          count: mine.length,
          pnl: mine.reduce((sum, p) => sum + p.pnl, 0),
        });
      }
    }
    return map;
  }, [assets, positions]);

  const selectAndClose = (asset: CryptoAsset) => {
    onSelectAsset(asset);
    onCloseMobile();
  };

  return (
    <>
      {/* Mobile backdrop */}
      <div
        aria-hidden="true"
        onClick={onCloseMobile}
        className={cx(
          'fixed inset-0 z-40 bg-black/60 backdrop-blur-sm transition-opacity duration-300 lg:hidden',
          mobileOpen ? 'opacity-100' : 'pointer-events-none opacity-0',
        )}
      />

      <aside
        aria-label="Primary"
        className={cx(
          'bg-sidebar border-hairline fixed inset-y-0 left-0 z-50 flex flex-col border-r transition-[width,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]',
          'lg:sticky lg:top-0 lg:z-30 lg:h-screen lg:translate-x-0',
          mobileOpen ? 'translate-x-0' : '-translate-x-full',
          isRail ? 'w-[76px]' : 'w-[288px]',
        )}
      >
        {/* soft top glow */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-48 bg-[radial-gradient(120%_80%_at_0%_0%,rgba(139,92,246,0.10),transparent_60%)]" />

        {/* Brand row */}
        <div
          className={cx(
            'relative flex h-16 shrink-0 items-center gap-2',
            isRail ? 'justify-center px-3' : 'justify-between px-5',
          )}
        >
          {isRail ? (
            <button
              type="button"
              onClick={onToggleCollapsed}
              aria-label="Expand sidebar"
              className="neu-sm neu-pressable flex size-9 items-center justify-center rounded-xl text-zinc-300 hover:text-white"
            >
              <PanelLeft className="size-4" />
            </button>
          ) : (
            <>
              <Logo href="/" />
              <button
                type="button"
                onClick={mobileOpen ? onCloseMobile : onToggleCollapsed}
                aria-label={mobileOpen ? 'Close menu' : 'Collapse sidebar'}
                className="border-hairline flex size-8 items-center justify-center rounded-lg border text-zinc-500 transition-colors hover:bg-white/[0.04] hover:text-zinc-200"
              >
                {mobileOpen ? <X className="size-4" /> : <PanelLeftClose className="size-4" />}
              </button>
            </>
          )}
        </div>

        <div
          className={cx(
            'relative min-h-0 flex-1 overflow-x-hidden overflow-y-auto pb-3',
            isRail ? 'px-3' : 'px-4',
          )}
        >
          {/* Markets */}
          <section aria-label="Markets">
            {isRail ? (
              <div className="divider-glow mx-auto mb-2 w-8 opacity-60" />
            ) : (
              <div className="mb-2 flex items-center justify-between px-2">
                <p className="text-[11px] font-medium tracking-[0.14em] text-zinc-600 uppercase">
                  Markets
                </p>
                <span className="flex items-center gap-1.5 text-[10px] text-zinc-500">
                  {assets.length > 0 ? <LiveDot className="size-1.5" /> : null}
                  {assets.length > 0 ? `${assets.length} live` : 'connecting'}
                </span>
              </div>
            )}

            {!isRail ? (
              <label className="neu-inset group mb-2 flex h-9 items-center gap-2.5 rounded-xl px-3 focus-within:ring-1 focus-within:ring-white/15">
                <Search className="size-3.5 shrink-0 text-zinc-500" />
                <input
                  ref={searchRef}
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' && filteredAssets[0]) {
                      selectAndClose(filteredAssets[0]);
                      setQuery('');
                      event.currentTarget.blur();
                    }
                  }}
                  placeholder="Find market…"
                  aria-label="Find market"
                  className="min-w-0 flex-1 bg-transparent text-xs text-zinc-200 outline-none placeholder:text-zinc-600"
                />
                <kbd className="border-hairline-strong flex h-5 shrink-0 items-center gap-0.5 rounded-md border bg-white/[0.03] px-1.5 font-mono text-[10px] text-zinc-500">
                  <Command className="size-2.5" />K
                </kbd>
              </label>
            ) : null}

            {assets.length === 0 ? (
              <ul className="space-y-1.5">
                {[0, 1, 2].map((i) => (
                  <li
                    key={i}
                    className={cx(
                      'animate-pulse rounded-xl bg-white/[0.03]',
                      isRail ? 'mx-auto size-11' : 'h-14',
                    )}
                  />
                ))}
              </ul>
            ) : (
              <ul className="space-y-1">
                {filteredAssets.map((asset) => {
                  const code = getMarketCode(asset.symbol);
                  const selected = asset.symbol === selectedSymbol;
                  const pct = sessionChangePct(asset, history);
                  const samples = history[asset.symbol]?.samples ?? [];
                  const hotkey = assets.indexOf(asset) + 1;
                  const exposure = positionsBySymbol.get(asset.symbol);

                  if (isRail) {
                    return (
                      <li key={asset.symbol}>
                        <button
                          type="button"
                          onClick={() => selectAndClose(asset)}
                          aria-pressed={selected}
                          title={`${code}/USDC · ${formatMarketPrice(asset.price)}`}
                          className={cx(
                            'relative mx-auto flex size-11 items-center justify-center rounded-xl transition-all',
                            selected ? 'neu-sm' : 'hover:bg-white/[0.04]',
                          )}
                        >
                          <CoinGlyph symbol={asset.symbol} size="sm" glow={selected} />
                          {exposure ? (
                            <span
                              className={cx(
                                'absolute top-1 right-1 size-1.5 rounded-full',
                                exposure.pnl >= 0 ? 'bg-profit' : 'bg-loss',
                              )}
                            />
                          ) : null}
                        </button>
                      </li>
                    );
                  }

                  return (
                    <li key={asset.symbol}>
                      <button
                        type="button"
                        onClick={() => selectAndClose(asset)}
                        aria-pressed={selected}
                        className={cx(
                          'group relative w-full overflow-hidden rounded-xl px-3 py-2.5 text-left transition-all duration-200',
                          selected
                            ? 'neu-sm shadow-[0_0_24px_-10px_rgba(255,255,255,0.25)]'
                            : 'border border-transparent hover:bg-white/[0.03]',
                        )}
                      >
                        {selected ? (
                          <span
                            className={cx(
                              'absolute top-3 left-0 h-6 w-[3px] rounded-r-full',
                              marketAccent[code] ?? 'bg-foreground',
                            )}
                          />
                        ) : null}
                        <div className="flex items-center gap-2.5">
                          <CoinGlyph symbol={asset.symbol} size="sm" glow={selected} />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <span
                                className={cx(
                                  'text-sm font-medium',
                                  selected ? 'text-zinc-50' : 'text-zinc-300',
                                )}
                              >
                                {code}
                                <span className="text-zinc-600">/USDC</span>
                              </span>
                              <span className="tabular font-mono text-xs text-zinc-100">
                                {formatMarketPrice(asset.price)}
                              </span>
                            </div>
                            <div className="mt-0.5 flex items-center justify-between gap-2">
                              <span className="truncate text-[11px] text-zinc-500">
                                {asset.name}
                              </span>
                              <span
                                className={cx(
                                  'tabular font-mono text-[10px]',
                                  (pct ?? 0) >= 0 ? 'text-profit' : 'text-loss',
                                )}
                              >
                                {formatSignedPercent(pct ?? 0)}
                              </span>
                            </div>
                          </div>
                          {hotkey > 0 && hotkey < 10 ? (
                            <kbd
                              className={cx(
                                'border-hairline-strong hidden h-5 w-5 shrink-0 items-center justify-center rounded-md border font-mono text-[10px] text-zinc-500 lg:flex',
                                selected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100',
                              )}
                            >
                              {hotkey}
                            </kbd>
                          ) : null}
                        </div>

                        {selected ? (
                          <MarketDetails
                            asset={asset}
                            samples={samples}
                            pct={pct}
                            exposure={exposure}
                          />
                        ) : exposure ? (
                          <p className="mt-1.5 pl-[34px] text-[10px] text-zinc-500">
                            {exposure.count} open ·{' '}
                            <span
                              className={cx(
                                'font-mono',
                                exposure.pnl >= 0 ? 'text-profit' : 'text-loss',
                              )}
                            >
                              {formatSignedCurrency(exposure.pnl)}
                            </span>
                          </p>
                        ) : null}
                      </button>
                    </li>
                  );
                })}
                {filteredAssets.length === 0 ? (
                  <li className="px-2 py-3 text-center text-xs text-zinc-500">
                    No market matches “{query}”
                  </li>
                ) : null}
              </ul>
            )}
          </section>

          {/* Navigation */}
          <SidebarNavigation
            isRail={isRail}
            active={active}
            onNavigate={onNavigate}
            onCloseMobile={onCloseMobile}
            positions={positions}
          />
        </div>

        <SidebarAccountCard isRail={isRail} email={email} onLogout={onLogout} />
      </aside>
    </>
  );
}

export type { NavKey } from '@repo/shared-contracts/web-trading-client/components/dashboard/markets/Sidebar';

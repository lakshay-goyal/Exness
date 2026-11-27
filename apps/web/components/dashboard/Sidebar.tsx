'use client';

import type { ReactElement, ComponentType } from 'react';
import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeftRight,
  BookOpen,
  ChartSpline,
  Command,
  History,
  LayoutDashboard,
  LogOut,
  PanelLeftClose,
  PanelLeft,
  Search,
  X,
} from 'lucide-react';
import { Logo } from '@/components/shared/primitives';
import {
  cx,
  formatMarketPrice,
  formatSignedCurrency,
  formatSignedPercent,
  getLiveAssetCandidates,
  getMarketCode,
  initialsFromEmail,
} from './format';
import { sessionChangePct } from './TickerStrip';
import type { CryptoAsset, OpenOrder, PriceHistory } from './types';
import { CoinGlyph, DeltaPill, LiveDot, Sparkline } from './ui';

export type NavKey = 'dashboard' | 'chart' | 'trade' | 'positions' | 'docs';

type NavItem = {
  key: NavKey;
  label: string;
  icon: ComponentType<{ className?: string }>;
  /** In-page anchor or route. */
  href: string;
  badge?: string;
};

const NAV_ITEMS: NavItem[] = [
  { key: 'dashboard', label: 'Overview', icon: LayoutDashboard, href: '#overview' },
  { key: 'chart', label: 'Chart', icon: ChartSpline, href: '#markets' },
  { key: 'trade', label: 'Order ticket', icon: ArrowLeftRight, href: '#trade' },
  { key: 'positions', label: 'Positions', icon: History, href: '#positions' },
  { key: 'docs', label: 'Docs', icon: BookOpen, href: '/docs', badge: 'API' },
];

const marketAccent: Record<string, string> = {
  BTC: 'bg-[#f7931a]',
  ETH: 'bg-[#7b8ff0]',
  SOL: 'bg-[#b45cff]',
};

type SidebarProps = {
  collapsed: boolean;
  onToggleCollapsed: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  active: NavKey;
  onNavigate: (key: NavKey) => void;
  email?: string | null;
  onLogout: () => void;
  assets: CryptoAsset[];
  history: PriceHistory;
  selectedSymbol?: string;
  onSelectAsset: (asset: CryptoAsset) => void;
  positions: OpenOrder[];
};

const isTypingTarget = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName));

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
      const mine = positions.filter((p) => getLiveAssetCandidates(p.symbol).includes(asset.symbol));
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
          <nav aria-label="Sections" className="mt-5">
            {isRail ? (
              <div className="divider-glow mx-auto mb-2 w-8 opacity-60" />
            ) : (
              <p className="mb-1.5 px-2 text-[11px] font-medium tracking-[0.14em] text-zinc-600 uppercase">
                Jump to
              </p>
            )}
            <ul className="space-y-0.5">
              {NAV_ITEMS.map((item) => {
                const isActive = active === item.key;
                const Icon = item.icon;
                const className = cx(
                  'group relative flex h-9 w-full items-center gap-3 rounded-xl text-left text-sm transition-all duration-200',
                  isRail ? 'justify-center px-0' : 'px-3',
                  isActive
                    ? 'bg-white/[0.04] text-zinc-50'
                    : 'text-zinc-400 hover:bg-white/[0.03] hover:text-zinc-100',
                );
                const content = (
                  <>
                    <Icon
                      className={cx(
                        'size-[17px] shrink-0 transition-colors',
                        isActive ? 'text-zinc-50' : 'text-zinc-500 group-hover:text-zinc-300',
                      )}
                    />
                    {!isRail ? (
                      <>
                        <span className="min-w-0 flex-1 truncate">{item.label}</span>
                        {item.key === 'positions' && positions.length > 0 ? (
                          <span className="border-hairline-strong tabular rounded-md border px-1.5 font-mono text-[10px] text-zinc-400">
                            {positions.length}
                          </span>
                        ) : null}
                        {item.badge ? (
                          <span className="rounded-md bg-violet-500/10 px-1.5 py-px text-[10px] font-medium text-violet-300 ring-1 ring-violet-400/20 ring-inset">
                            {item.badge}
                          </span>
                        ) : null}
                      </>
                    ) : null}
                  </>
                );
                const handle = () => {
                  onNavigate(item.key);
                  onCloseMobile();
                };
                return (
                  <li key={item.key}>
                    {item.href.startsWith('/') ? (
                      <Link
                        href={item.href}
                        className={className}
                        title={isRail ? item.label : undefined}
                        onClick={handle}
                      >
                        {content}
                      </Link>
                    ) : (
                      <a
                        href={item.href}
                        className={className}
                        title={isRail ? item.label : undefined}
                        aria-current={isActive ? 'location' : undefined}
                        onClick={handle}
                      >
                        {content}
                      </a>
                    )}
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>

        {/* User card */}
        <div
          className={cx(
            'relative shrink-0 border-t border-white/[0.05] py-3',
            isRail ? 'px-3' : 'px-4',
          )}
        >
          <div
            className={cx(
              'flex items-center gap-3 rounded-xl',
              isRail ? 'flex-col' : 'border-hairline border bg-white/[0.02] p-2',
            )}
          >
            <span className="neu-sm flex size-9 shrink-0 items-center justify-center rounded-full font-mono text-[11px] font-semibold text-zinc-200">
              {initialsFromEmail(email)}
            </span>
            {!isRail ? (
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-zinc-100">Trader account</p>
                <p className="truncate text-xs text-zinc-500" title={email ?? undefined}>
                  {email || 'Signed in'}
                </p>
              </div>
            ) : null}
            <button
              type="button"
              onClick={onLogout}
              aria-label="Log out"
              title="Log out"
              className="flex size-8 shrink-0 items-center justify-center rounded-lg text-zinc-500 transition-colors hover:bg-rose-500/10 hover:text-rose-300"
            >
              <LogOut className="size-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}

/** Expanded detail block for the market currently being charted. */
function MarketDetails({
  asset,
  samples,
  pct,
  exposure,
}: {
  asset: CryptoAsset;
  samples: number[];
  pct: number | null;
  exposure?: { count: number; pnl: number };
}): ReactElement {
  const high = samples.length ? Math.max(...samples, asset.price) : asset.price;
  const low = samples.length ? Math.min(...samples, asset.price) : asset.price;
  const spread = Math.max(asset.ask - asset.bid, 0);
  const spreadBps = asset.price > 0 ? (spread / asset.price) * 10_000 : 0;
  // Where the live price sits inside the session range (0 = low, 1 = high).
  const position = high > low ? (asset.price - low) / (high - low) : 0.5;

  return (
    <div className="mt-2.5 space-y-2.5">
      <Sparkline
        values={samples}
        positive={(pct ?? 0) >= 0}
        width={220}
        height={40}
        className="h-10 w-full"
      />
      <dl className="grid grid-cols-3 gap-1.5 font-mono text-[10px]">
        {[
          { k: 'Bid', v: formatMarketPrice(asset.bid), tone: 'text-profit' },
          { k: 'Ask', v: formatMarketPrice(asset.ask), tone: 'text-loss' },
          { k: 'Spread', v: `${spreadBps.toFixed(1)}bp`, tone: 'text-zinc-200' },
        ].map((row) => (
          <div key={row.k} className="neu-inset rounded-lg px-2 py-1.5">
            <dt className="text-zinc-500">{row.k}</dt>
            <dd className={cx('tabular truncate', row.tone)}>{row.v}</dd>
          </div>
        ))}
      </dl>
      <div>
        <div className="flex justify-between font-mono text-[10px] text-zinc-500">
          <span>L {formatMarketPrice(low)}</span>
          <span>H {formatMarketPrice(high)}</span>
        </div>
        <div className="neu-inset relative mt-1 h-1.5 rounded-full">
          <span
            className="absolute top-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-zinc-100 shadow-[0_0_8px_rgba(255,255,255,0.6)] transition-[left] duration-500"
            style={{ left: `${Math.min(Math.max(position, 0), 1) * 100}%` }}
          />
        </div>
        <p className="mt-1 text-center text-[10px] text-zinc-600">Session range</p>
      </div>
      <div className="flex items-center justify-between gap-2 border-t border-white/[0.06] pt-2 text-[11px]">
        <span className="text-zinc-500">
          {exposure
            ? `${exposure.count} open position${exposure.count === 1 ? '' : 's'}`
            : 'No open positions'}
        </span>
        {exposure ? (
          <DeltaPill value={exposure.pnl} size="xs">
            {formatSignedCurrency(exposure.pnl)}
          </DeltaPill>
        ) : null}
      </div>
    </div>
  );
}

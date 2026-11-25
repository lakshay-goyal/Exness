'use client';

import type { ReactElement, ComponentType } from 'react';
import { useEffect, useRef } from 'react';
import Link from 'next/link';
import {
  ArrowLeftRight,
  BookOpen,
  BriefcaseBusiness,
  ChartCandlestick,
  Command,
  History,
  LayoutDashboard,
  LogOut,
  PanelLeftClose,
  PanelLeft,
  Search,
  Settings,
  Sparkles,
  Wallet,
  X,
} from 'lucide-react';
import { Logo } from '@/components/shared/primitives';
import { cx, initialsFromEmail } from './format';

export type NavKey =
  | 'dashboard'
  | 'markets'
  | 'portfolio'
  | 'wallet'
  | 'trade'
  | 'history'
  | 'docs'
  | 'settings';

type NavItem = {
  key: NavKey;
  label: string;
  icon: ComponentType<{ className?: string }>;
  /** In-page anchor or route. */
  href?: string;
  badge?: string;
};

const NAV_GROUPS: Array<{ label: string; items: NavItem[] }> = [
  {
    label: 'Overview',
    items: [
      { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, href: '#overview' },
      { key: 'markets', label: 'Markets', icon: ChartCandlestick, href: '#markets' },
    ],
  },
  {
    label: 'Account',
    items: [
      { key: 'portfolio', label: 'Portfolio', icon: BriefcaseBusiness, href: '#portfolio' },
      { key: 'wallet', label: 'Wallet', icon: Wallet, href: '#account' },
    ],
  },
  {
    label: 'Activity',
    items: [
      { key: 'trade', label: 'Trade', icon: ArrowLeftRight, href: '#trade' },
      { key: 'history', label: 'History', icon: History, href: '#positions' },
    ],
  },
  {
    label: 'Others',
    items: [
      { key: 'docs', label: 'Docs', icon: BookOpen, href: '/docs', badge: 'API' },
      { key: 'settings', label: 'Settings', icon: Settings },
    ],
  },
];

type SidebarProps = {
  collapsed: boolean;
  onToggleCollapsed: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  active: NavKey;
  onNavigate: (key: NavKey) => void;
  email?: string | null;
  onLogout: () => void;
  marketCount: number;
};

export function Sidebar({
  collapsed,
  onToggleCollapsed,
  mobileOpen,
  onCloseMobile,
  active,
  onNavigate,
  email,
  onLogout,
  marketCount,
}: SidebarProps): ReactElement {
  const searchRef = useRef<HTMLInputElement | null>(null);

  // ⌘K / Ctrl+K focuses the search field.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        searchRef.current?.focus();
      }
      if (event.key === 'Escape') onCloseMobile();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onCloseMobile]);

  // On the mobile drawer we always render the expanded variant.
  const isRail = collapsed && !mobileOpen;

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
          isRail ? 'w-[76px]' : 'w-[272px]',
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

        {/* Search */}
        <div className={cx('relative shrink-0 pb-2', isRail ? 'px-3' : 'px-4')}>
          {isRail ? (
            <button
              type="button"
              aria-label="Search"
              onClick={() => {
                onToggleCollapsed();
                setTimeout(() => searchRef.current?.focus(), 320);
              }}
              className="neu-inset flex h-10 w-full items-center justify-center rounded-xl text-zinc-500 hover:text-zinc-200"
            >
              <Search className="size-4" />
            </button>
          ) : (
            <label className="neu-inset group flex h-10 items-center gap-2.5 rounded-xl px-3 focus-within:ring-1 focus-within:ring-white/15">
              <Search className="size-4 shrink-0 text-zinc-500" />
              <input
                ref={searchRef}
                type="search"
                placeholder="Search…"
                aria-label="Search"
                className="min-w-0 flex-1 bg-transparent text-sm text-zinc-200 outline-none placeholder:text-zinc-600"
              />
              <kbd className="border-hairline-strong flex h-5 shrink-0 items-center gap-0.5 rounded-md border bg-white/[0.03] px-1.5 font-mono text-[10px] text-zinc-500">
                <Command className="size-2.5" />K
              </kbd>
            </label>
          )}
        </div>

        {/* Nav */}
        <nav
          className={cx('relative min-h-0 flex-1 overflow-y-auto py-2', isRail ? 'px-3' : 'px-4')}
        >
          {NAV_GROUPS.map((group) => (
            <div key={group.label} className="mb-4 last:mb-0">
              {isRail ? (
                <div className="divider-glow mx-auto mb-2 w-8 opacity-60" />
              ) : (
                <p className="mb-1.5 px-2 text-[11px] font-medium tracking-[0.14em] text-zinc-600 uppercase">
                  {group.label}
                </p>
              )}
              <ul className="space-y-0.5">
                {group.items.map((item) => {
                  const isActive = active === item.key;
                  const Icon = item.icon;
                  const content = (
                    <>
                      {isActive ? (
                        <span className="bg-foreground absolute top-1/2 left-0 h-5 w-[3px] -translate-y-1/2 rounded-r-full shadow-[0_0_12px_rgba(255,255,255,0.6)]" />
                      ) : null}
                      <Icon
                        className={cx(
                          'size-[18px] shrink-0 transition-colors',
                          isActive ? 'text-zinc-50' : 'text-zinc-500 group-hover:text-zinc-300',
                        )}
                      />
                      {!isRail ? (
                        <>
                          <span className="min-w-0 flex-1 truncate">{item.label}</span>
                          {item.key === 'markets' && marketCount > 0 ? (
                            <span className="border-hairline-strong tabular rounded-md border px-1.5 font-mono text-[10px] text-zinc-400">
                              {marketCount}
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
                  const className = cx(
                    'group relative flex h-10 w-full items-center gap-3 rounded-xl text-left text-sm transition-all duration-200',
                    isRail ? 'justify-center px-0' : 'px-3',
                    isActive
                      ? 'neu-sm text-zinc-50 shadow-[0_0_24px_-8px_rgba(255,255,255,0.25)]'
                      : 'border border-transparent text-zinc-400 hover:bg-white/[0.03] hover:text-zinc-100',
                  );
                  const handle = () => {
                    onNavigate(item.key);
                    onCloseMobile();
                  };
                  return (
                    <li key={item.key}>
                      {item.href?.startsWith('/') ? (
                        <Link
                          href={item.href}
                          className={className}
                          title={isRail ? item.label : undefined}
                          onClick={handle}
                        >
                          {content}
                        </Link>
                      ) : item.href ? (
                        <a
                          href={item.href}
                          className={className}
                          title={isRail ? item.label : undefined}
                          aria-current={isActive ? 'page' : undefined}
                          onClick={handle}
                        >
                          {content}
                        </a>
                      ) : (
                        <button
                          type="button"
                          className={className}
                          title={isRail ? item.label : undefined}
                          onClick={handle}
                        >
                          {content}
                        </button>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        {/* What's new */}
        {!isRail ? (
          <div className="relative shrink-0 px-4 pb-3">
            <div className="border-hairline relative overflow-hidden rounded-2xl border bg-white/[0.02] p-4">
              <div className="bg-dots mask-radial pointer-events-none absolute inset-0 opacity-60" />
              <div className="relative">
                <p className="flex items-center gap-1.5 text-[11px] font-medium tracking-[0.14em] text-zinc-500 uppercase">
                  <Sparkles className="size-3 text-violet-300" /> What&apos;s new
                </p>
                <ul className="mt-2.5 space-y-1.5 border-l border-white/10 pl-3 text-xs text-zinc-300">
                  <li>Smooth area chart mode</li>
                  <li>Live margin gauge</li>
                  <li>
                    <Link
                      href="/docs"
                      className="text-zinc-400 underline-offset-2 hover:text-white hover:underline"
                    >
                      API reference →
                    </Link>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        ) : null}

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

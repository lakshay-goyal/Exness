'use client';

import { Bell, ChevronRight, LayoutDashboard, Menu, Wallet } from 'lucide-react';
import type { ReactElement } from 'react';
import { useEffect, useState } from 'react';

import { cx, formatCurrency } from '../shared/format';
import { type Timeframe, TIMEFRAMES } from '../shared/types';
import { LiveDot, Segmented } from '../shared/ui';

/** Sticky slim bar: breadcrumb, connection status, balance chip. */
export function Topbar({
  onOpenMobile,
  balance,
  balanceLoading,
  connected,
}: {
  onOpenMobile: () => void;
  balance: number | null;
  balanceLoading: boolean;
  connected: boolean;
}): ReactElement {
  return (
    <header className="sticky top-0 z-30 border-b border-white/[0.06] bg-[rgb(7_7_10/0.72)] backdrop-blur-xl backdrop-saturate-150">
      <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobile}
            aria-label="Open menu"
            className="neu-sm neu-pressable flex size-9 shrink-0 items-center justify-center rounded-xl text-zinc-300 lg:hidden"
          >
            <Menu className="size-4" />
          </button>
          <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-2 text-sm">
            <LayoutDashboard className="hidden size-4 text-zinc-500 sm:block" />
            <span className="hidden text-zinc-500 sm:inline">Overview</span>
            <ChevronRight className="hidden size-3.5 text-zinc-700 sm:block" />
            <span className="truncate font-medium text-zinc-100">Dashboard</span>
          </nav>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <span
            className={cx(
              'border-hairline hidden h-9 items-center gap-2 rounded-xl border px-3 text-xs md:inline-flex',
              connected ? 'text-zinc-300' : 'text-zinc-500',
            )}
          >
            {connected ? (
              <LiveDot />
            ) : (
              <span className="animate-pulse-soft size-2 rounded-full bg-amber-400" />
            )}
            {connected ? 'Market feed live' : 'Connecting…'}
          </span>
          <button
            type="button"
            aria-label="Notifications"
            className="border-hairline hidden size-9 items-center justify-center rounded-xl border text-zinc-400 transition-colors hover:bg-white/[0.04] hover:text-zinc-100 sm:flex"
          >
            <Bell className="size-4" />
          </button>
          <div className="neu-sm flex h-9 items-center gap-2 rounded-xl pr-3 pl-1.5">
            <span className="neu-inset flex size-6 items-center justify-center rounded-lg text-zinc-400">
              <Wallet className="size-3.5" />
            </span>
            <span className="text-muted-foreground hidden text-xs sm:inline">Balance</span>
            <span className="tabular font-mono text-sm font-medium text-zinc-50">
              {balanceLoading && balance === null ? '···' : formatCurrency(balance)}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}

const greetingFor = (hour: number) =>
  hour < 5
    ? 'Good evening'
    : hour < 12
      ? 'Good morning'
      : hour < 18
        ? 'Good afternoon'
        : 'Good evening';

const relativeTime = (ms: number) => {
  const s = Math.max(0, Math.round(ms / 1000));
  if (s < 2) return 'just now';
  if (s < 60) return `${s}s ago`;
  const m = Math.round(s / 60);
  if (m < 60) return `${m} min ago`;
  return `${Math.round(m / 60)}h ago`;
};

/** Greeting, last-update indicator and the global chart timeframe control. */
export function PageHeader({
  name,
  lastUpdate,
  timeframe,
  onTimeframeChange,
}: {
  name: string;
  lastUpdate?: number;
  timeframe: Timeframe;
  onTimeframeChange: (value: Timeframe) => void;
}): ReactElement {
  // Time-dependent text is computed after mount to avoid hydration mismatches.
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const greeting = now === null ? 'Welcome back' : greetingFor(new Date(now).getHours());
  const dateLabel =
    now === null
      ? ''
      : new Date(now).toLocaleDateString('en-US', {
          weekday: 'long',
          month: 'short',
          day: 'numeric',
        });

  return (
    <div
      id="overview"
      className="flex scroll-mt-24 flex-col gap-4 md:flex-row md:items-end md:justify-between"
    >
      <div className="min-w-0">
        <div className="text-muted-foreground mb-2 flex items-center gap-2 text-xs">
          <span className="neu-sm flex size-5 items-center justify-center rounded-full">
            <span className="size-1.5 rounded-full bg-zinc-200" />
          </span>
          <span>
            Last update:{' '}
            <span className="text-zinc-200">
              {lastUpdate && now !== null ? relativeTime(now - lastUpdate) : 'waiting for feed'}
            </span>
          </span>
          {dateLabel ? <span className="hidden text-zinc-600 sm:inline">· {dateLabel}</span> : null}
        </div>
        <h1 className="font-display text-gradient text-2xl font-medium tracking-[-0.03em] sm:text-3xl">
          {greeting}, {name}
        </h1>
      </div>
      <div className="flex items-center gap-3">
        <span className="text-muted-foreground hidden text-xs xl:inline">Chart timeframe</span>
        <Segmented
          ariaLabel="Chart timeframe"
          options={TIMEFRAMES}
          value={timeframe}
          onChange={onTimeframeChange}
          className="max-w-full overflow-x-auto"
        />
      </div>
    </div>
  );
}

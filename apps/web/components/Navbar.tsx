'use client';

import { useEffect, useState } from 'react';
import type { ReactElement } from 'react';
import Link from 'next/link';
import { ArrowRight, LayoutDashboard, LogOut, Menu, RefreshCw, Wallet, X } from 'lucide-react';
import { fetchBalance, selectBalance, selectBalanceLoading } from '@repo/state';
import { useAuth } from '@/context/AuthContext';
import { useAppDispatch, useAppSelector } from '@/lib/store/hooks';
import { Logo, PillButton } from '@/components/shared/primitives';
import { cn } from '@/lib/utils';

interface NavbarProps {
  /** Marketing links (landing). `false` renders the compact full-width app bar. */
  showNavLinks?: boolean;
}

const NAV_LINKS: ReadonlyArray<{ label: string; href: string }> = [
  { label: 'Features', href: '/#features' },
  { label: 'How it works', href: '/#how-it-works' },
  { label: 'Markets', href: '/#markets' },
  { label: 'Pricing', href: '/#pricing' },
  { label: 'Docs', href: '/docs' },
];

function formatCurrency(value: number | null): string {
  if (value === null || Number.isNaN(value)) return '--';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

function BalanceChip({
  balance,
  loading,
  onRefresh,
  className,
}: {
  balance: number | null;
  loading: boolean;
  onRefresh: () => void;
  className?: string;
}): ReactElement {
  return (
    <div
      className={cn(
        'neu-inset flex h-9 min-w-0 items-center gap-2 rounded-full pr-1 pl-3 text-sm',
        className,
      )}
    >
      <Wallet className="text-muted-foreground size-3.5 shrink-0" aria-hidden="true" />
      <span className="sr-only">Balance</span>
      <span className="tabular max-w-[10rem] truncate font-mono text-[13px] font-medium text-white">
        {loading ? 'Loading…' : formatCurrency(balance)}
      </span>
      <button
        type="button"
        onClick={onRefresh}
        disabled={loading}
        aria-label="Refresh balance"
        className="text-muted-foreground flex size-7 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-white/[0.06] hover:text-white focus-visible:ring-2 focus-visible:ring-white/30 focus-visible:outline-none disabled:opacity-50"
      >
        <RefreshCw className={cn('size-3.5', loading && 'animate-spin')} aria-hidden="true" />
      </button>
    </div>
  );
}

export function Navbar({ showNavLinks = true }: NavbarProps): ReactElement {
  const dispatch = useAppDispatch();
  const { isAuthenticated, user, logout } = useAuth();
  const balance = useAppSelector(selectBalance);
  const balanceLoading = useAppSelector(selectBalanceLoading);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = (): void => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileMenuOpen]);

  const displayName = user?.email ? user.email.split('@')[0] : 'User';
  const initial = (displayName?.[0] ?? 'U').toUpperCase();
  const closeMenu = (): void => setMobileMenuOpen(false);
  const refresh = (): void => {
    dispatch(fetchBalance()).catch(() => undefined);
  };

  // Outside the dashboard nothing polls, so load the balance once per session.
  useEffect(() => {
    if (isAuthenticated) dispatch(fetchBalance()).catch(() => undefined);
  }, [dispatch, isAuthenticated]);

  const desktopActions = isAuthenticated ? (
    <>
      <BalanceChip balance={balance} loading={balanceLoading} onRefresh={refresh} />
      <PillButton href="/dashboard" variant="ghost" className="h-9 px-4">
        <LayoutDashboard className="size-3.5" aria-hidden="true" />
        Dashboard
      </PillButton>
      <span
        title={user?.email ?? undefined}
        className="border-hairline-strong hidden size-9 items-center justify-center rounded-full border bg-white/[0.04] text-xs font-medium xl:flex"
        aria-hidden="true"
      >
        {initial}
      </span>
      <button
        type="button"
        onClick={logout}
        aria-label="Log out"
        className="text-muted-foreground flex size-9 items-center justify-center rounded-full transition-colors hover:bg-white/[0.06] hover:text-white focus-visible:ring-2 focus-visible:ring-white/30 focus-visible:outline-none"
      >
        <LogOut className="size-4" aria-hidden="true" />
      </button>
    </>
  ) : (
    <>
      <Link
        href="/login"
        className="text-muted-foreground inline-flex h-9 items-center rounded-full px-4 text-sm font-medium transition-colors hover:text-white focus-visible:ring-2 focus-visible:ring-white/30 focus-visible:outline-none"
      >
        Sign in
      </Link>
      <PillButton href="/login" className="h-9 px-4">
        Start trading
        <ArrowRight className="size-3.5" aria-hidden="true" />
      </PillButton>
    </>
  );

  const mobileAuth = isAuthenticated ? (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-muted-foreground text-xs">Signed in as</p>
          <p className="truncate text-sm font-medium">{user?.email ?? displayName}</p>
        </div>
        <span
          className="border-hairline-strong flex size-9 shrink-0 items-center justify-center rounded-full border bg-white/[0.04] text-xs font-medium"
          aria-hidden="true"
        >
          {initial}
        </span>
      </div>
      <BalanceChip
        balance={balance}
        loading={balanceLoading}
        onRefresh={refresh}
        className="w-full justify-between"
      />
      <div className="grid grid-cols-2 gap-2">
        <PillButton href="/dashboard" className="w-full">
          Dashboard
        </PillButton>
        <button
          type="button"
          onClick={() => {
            closeMenu();
            logout();
          }}
          className="neu-sm neu-pressable text-foreground inline-flex h-10 items-center justify-center gap-2 rounded-full text-sm font-medium hover:text-white"
        >
          <LogOut className="size-4" aria-hidden="true" />
          Log out
        </button>
      </div>
    </div>
  ) : (
    <div className="grid grid-cols-2 gap-2">
      <PillButton href="/login" variant="ghost" className="w-full">
        Sign in
      </PillButton>
      <PillButton href="/login" className="w-full">
        Start trading
      </PillButton>
    </div>
  );

  const menuButton = (
    <button
      type="button"
      onClick={() => setMobileMenuOpen((open) => !open)}
      aria-expanded={mobileMenuOpen}
      aria-controls="mobile-nav"
      aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
      className="neu-sm neu-pressable flex size-9 items-center justify-center rounded-full text-zinc-300 hover:text-white focus-visible:ring-2 focus-visible:ring-white/30 focus-visible:outline-none"
    >
      {mobileMenuOpen ? (
        <X className="size-4" aria-hidden="true" />
      ) : (
        <Menu className="size-4" aria-hidden="true" />
      )}
    </button>
  );

  /* ---------------- Compact app bar (dashboard etc.) ---------------- */
  if (!showNavLinks) {
    return (
      <nav
        aria-label="Primary"
        className="glass fixed inset-x-0 top-0 z-50"
        style={{ borderWidth: '0 0 1px 0' }}
      >
        <div className="flex h-16 w-full items-center justify-between gap-4 px-4 sm:px-5">
          <Logo />
          <div className="hidden min-w-0 items-center gap-2 md:flex">{desktopActions}</div>
          <div className="md:hidden">{menuButton}</div>
        </div>
        {mobileMenuOpen ? (
          <div id="mobile-nav" className="border-hairline border-t px-4 py-4 md:hidden">
            {mobileAuth}
          </div>
        ) : null}
      </nav>
    );
  }

  /* ---------------- Floating pill nav (marketing) ---------------- */
  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-4 sm:pt-4">
      <nav
        aria-label="Primary"
        className={cn(
          'glass pointer-events-auto mx-auto grid h-14 max-w-6xl grid-cols-[1fr_auto] items-center gap-3 rounded-full pr-2 pl-4 transition-[background-color,box-shadow,border-color] duration-300 lg:grid-cols-[1fr_auto_1fr]',
          scrolled
            ? 'border-hairline-strong shadow-[0_12px_40px_-12px_rgb(0_0_0/0.8),inset_0_1px_0_rgb(255_255_255/0.06)]'
            : 'shadow-[inset_0_1px_0_rgb(255_255_255/0.05)]',
        )}
        style={scrolled ? { backgroundColor: 'rgb(10 10 13 / 0.86)' } : undefined}
      >
        <div className="flex min-w-0 items-center">
          <Logo />
        </div>

        <ul className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className="text-muted-foreground inline-flex h-9 items-center rounded-full px-3.5 text-[13px] font-medium transition-colors hover:bg-white/[0.04] hover:text-white focus-visible:ring-2 focus-visible:ring-white/30 focus-visible:outline-none"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex items-center justify-end gap-2">
          <div className="hidden min-w-0 items-center gap-2 md:flex">{desktopActions}</div>
          <div className="lg:hidden">{menuButton}</div>
        </div>
      </nav>

      {mobileMenuOpen ? (
        <div
          id="mobile-nav"
          className="glass animate-fade-up pointer-events-auto mx-auto mt-2 max-w-6xl rounded-3xl p-2 shadow-[0_24px_60px_-20px_rgb(0_0_0/0.9),inset_0_1px_0_rgb(255_255_255/0.05)] lg:hidden"
          style={{ backgroundColor: 'rgb(10 10 13 / 0.92)', animationDuration: '0.35s' }}
        >
          <ul className="flex flex-col">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={closeMenu}
                  className="flex h-11 items-center justify-between rounded-2xl px-4 text-sm font-medium text-zinc-300 transition-colors hover:bg-white/[0.04] hover:text-white"
                >
                  {link.label}
                  <ArrowRight className="text-muted-foreground size-3.5" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
          <div className="md:hidden">
            <div className="divider-glow mx-3 my-2" />
            <div className="p-2">{mobileAuth}</div>
          </div>
        </div>
      ) : null}
    </header>
  );
}

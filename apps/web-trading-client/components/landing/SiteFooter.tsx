import type { FooterLink } from '@repo/shared-contracts/web-trading-client/components/landing/SiteFooter';
import { ArrowUpRight, BookOpen, Mail, TriangleAlert } from 'lucide-react';
import Link from 'next/link';
import type { ReactElement, ReactNode } from 'react';

import { LineTerrain } from '@/components/shared/LineTerrain';
import { Container, Logo } from '@/components/shared/primitives';
import { cn } from '@/lib/utils';

const COLUMNS: Array<{ label: string; links: FooterLink[] }> = [
  {
    label: 'Platform',
    links: [
      { label: 'Trading terminal', href: '/dashboard' },
      { label: 'Open an account', href: '/login' },
      { label: 'Account types', href: '/#pricing' },
      { label: 'Performance', href: '/#performance' },
    ],
  },
  {
    label: 'Markets',
    links: [
      { label: 'Bitcoin CFDs', href: '/dashboard' },
      { label: 'Ethereum CFDs', href: '/dashboard' },
      { label: 'Solana CFDs', href: '/dashboard' },
      { label: 'All markets', href: '/#markets', badge: '100+' },
    ],
  },
  {
    label: 'Developers',
    links: [
      { label: 'Documentation', href: '/docs' },
      { label: 'API reference', href: '/docs#api-endpoints', badge: 'v1' },
      { label: 'Architecture', href: '/docs#architecture' },
      { label: 'Infrastructure', href: '/docs#infrastructure' },
    ],
  },
  {
    label: 'Company',
    links: [
      { label: 'How it works', href: '/#how-it-works' },
      { label: 'Traders', href: '/#testimonials' },
      { label: 'FAQ', href: '/#faq' },
      { label: 'Risk disclosure', href: '#risk-warning' },
    ],
  },
];

const LEGAL: FooterLink[] = [
  { label: 'Privacy', href: '#' },
  { label: 'Terms', href: '#' },
  { label: 'Cookies', href: '#' },
];

/** Dummy quotes for the HUD over the landscape (matches the rest of the page). */
const TICKER = [
  { sym: 'BTC/USD', px: '97,412.50', chg: '+2.41%', up: true },
  { sym: 'ETH/USD', px: '3,642.15', chg: '+1.86%', up: true },
  { sym: 'SOL/USD', px: '241.07', chg: '+5.12%', up: true },
  { sym: 'BNB/USD', px: '658.30', chg: '-0.74%', up: false },
];

const STACK = ['Cloudflare', 'Convex', 'Upstash', 'Binance'];

function GithubIcon(): ReactElement {
  return (
    <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden="true">
      <path d="M12 .3a12 12 0 0 0-3.8 23.38c.6.11.82-.26.82-.58v-2.03c-3.34.73-4.04-1.61-4.04-1.61-.55-1.39-1.33-1.76-1.33-1.76-1.09-.74.08-.73.08-.73 1.2.09 1.84 1.24 1.84 1.24 1.07 1.83 2.81 1.3 3.5 1 .1-.78.42-1.3.76-1.6-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.14-.3-.54-1.52.1-3.18 0 0 1-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.28-1.55 3.29-1.23 3.29-1.23.64 1.66.24 2.88.12 3.18a4.65 4.65 0 0 1 1.23 3.22c0 4.61-2.8 5.63-5.48 5.92.42.36.81 1.1.81 2.22v3.29c0 .32.21.7.82.58A12 12 0 0 0 12 .3" />
    </svg>
  );
}

function XIcon(): ReactElement {
  return (
    <svg viewBox="0 0 24 24" className="size-3.5" fill="currentColor" aria-hidden="true">
      <path d="M18.9 1.15h3.68l-8.04 9.19L24 22.85h-7.4l-5.8-7.58-6.64 7.58H.47l8.6-9.83L0 1.15h7.6l5.24 6.93zM17.6 20.64h2.04L6.49 3.24H4.3z" />
    </svg>
  );
}

function SocialButton({
  href,
  label,
  children,
}: {
  href: string;
  label: string;
  children: ReactNode;
}): ReactElement {
  const external = href.startsWith('http');
  return (
    <a
      href={href}
      aria-label={label}
      {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}
      className="neu-sm neu-pressable flex size-9 items-center justify-center rounded-full text-zinc-400 hover:text-white focus-visible:ring-2 focus-visible:ring-white/30 focus-visible:outline-none"
    >
      {children}
    </a>
  );
}

export function SiteFooter(): ReactElement {
  return (
    <footer className="bg-background relative overflow-hidden">
      <style>{`
        .footer-wordmark {
          background-image: radial-gradient(circle at center, rgb(255 255 255 / 0.42) 1px, transparent 1.45px);
          background-size: 5px 5px;
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
          -webkit-mask-image: linear-gradient(to bottom, #000 10%, rgb(0 0 0 / 0.35) 55%, transparent 92%);
          mask-image: linear-gradient(to bottom, #000 10%, rgb(0 0 0 / 0.35) 55%, transparent 92%);
        }
        @keyframes footer-ping { 0% { transform: scale(1); opacity: .7 } 80%, 100% { transform: scale(2.6); opacity: 0 } }
        .footer-ping { animation: footer-ping 2.2s cubic-bezier(0, 0, .2, 1) infinite; }
      `}</style>

      {/* ── ASCII landscape band ─────────────────────────────── */}
      <div className="relative h-[560px] sm:h-[580px] md:h-[640px]">
        <LineTerrain peakX={0.66} horizon={0.64} lines={260} peakHeight={1.02} />

        {/* blend into the page above / the footer body below */}
        <div
          aria-hidden="true"
          className="from-background pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b to-transparent"
        />
        <div
          aria-hidden="true"
          className="from-background via-background/90 md:via-background/85 pointer-events-none absolute inset-x-0 bottom-0 h-[64%] bg-gradient-to-t to-transparent md:h-[46%]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_75%_60%_at_50%_45%,transparent_55%,var(--background)_100%)]"
        />
        {/* soft shade behind the headline so it stays legible over the terrain */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_55%_38%_at_22%_82%,rgb(7_7_10/0.85)_0%,transparent_100%)]"
        />

        <Container className="relative flex h-full flex-col justify-between pt-16 pb-10 md:pt-20 md:pb-14">
          {/* terminal-style HUD over the sky */}
          <div className="flex items-start justify-between gap-6 font-mono text-[10.5px] tracking-[0.08em] text-zinc-500 uppercase">
            <ul className="flex flex-wrap gap-x-6 gap-y-1.5" aria-label="Sample market quotes">
              <li className="flex items-center gap-2 text-zinc-300">
                <span className="relative flex size-1.5">
                  <span className="footer-ping bg-profit absolute inset-0 rounded-full" />
                  <span className="bg-profit relative size-1.5 rounded-full" />
                </span>
                Live
              </li>
              {TICKER.map((q, i) => (
                <li key={q.sym} className={cn('tabular gap-2', i > 1 ? 'hidden md:flex' : 'flex')}>
                  <span className="text-zinc-400">{q.sym}</span>
                  <span className="text-zinc-200">{q.px}</span>
                  <span className={q.up ? 'text-profit' : 'text-loss'}>{q.chg}</span>
                </li>
              ))}
            </ul>
            <p className="tabular hidden shrink-0 text-right lg:block">
              engine p50 <span className="text-zinc-200">4ms</span>
              <span className="mx-2 text-zinc-700">/</span>
              open <span className="text-zinc-200">24/7</span>
            </p>
          </div>

          {/* headline + CTAs sitting on the terrain */}
          <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
            <h2 className="max-w-3xl font-mono text-[30px] leading-[1.08] font-light tracking-[-0.045em] text-balance text-white/35 sm:text-5xl md:text-[56px]">
              Trade the <span className="text-white">markets</span> with the{' '}
              <span className="text-white">precision</span> they demand
            </h2>
            <div className="flex shrink-0 flex-wrap items-center gap-3">
              <Link
                href="/login"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-white px-5 text-sm font-medium text-black shadow-[0_10px_34px_-10px_rgba(255,255,255,0.45)] transition-colors hover:bg-zinc-200 focus-visible:ring-2 focus-visible:ring-white/40 focus-visible:outline-none"
              >
                Open an account <ArrowUpRight className="size-4" aria-hidden="true" />
              </Link>
              <Link
                href="/docs"
                className="neu-sm neu-pressable inline-flex h-11 items-center justify-center gap-2 rounded-full px-5 text-sm font-medium text-zinc-200 hover:text-white focus-visible:ring-2 focus-visible:ring-white/30 focus-visible:outline-none"
              >
                <BookOpen className="size-4" aria-hidden="true" /> Read the docs
              </Link>
            </div>
          </div>
        </Container>
      </div>

      {/* ── Footer body ──────────────────────────────────────── */}
      <Container className="relative">
        <div className="divider-glow" />

        <div className="grid gap-14 pt-14 pb-12 md:pt-16 lg:grid-cols-12 lg:gap-10">
          {/* brand block */}
          <div className="lg:col-span-4">
            <Logo />
            <p className="text-muted-foreground mt-5 max-w-xs text-sm leading-relaxed text-pretty">
              Crypto CFDs on an in-memory matching engine. Live Binance prices, leverage up to
              1:100, open around the clock.
            </p>

            <div className="neu-inset mt-6 inline-flex h-8 items-center gap-2.5 rounded-full pr-3.5 pl-3 text-xs text-zinc-300">
              <span className="relative flex size-1.5">
                <span className="footer-ping bg-profit absolute inset-0 rounded-full" />
                <span className="bg-profit relative size-1.5 rounded-full" />
              </span>
              All systems operational
              <span className="tabular font-mono text-[10.5px] text-zinc-500">99.98%</span>
            </div>

            <div className="mt-6 flex items-center gap-2.5">
              <SocialButton
                href="https://github.com/lakshay-goyal/Exness"
                label="CryptoCFD on GitHub"
              >
                <GithubIcon />
              </SocialButton>
              <SocialButton href="#" label="CryptoCFD on X">
                <XIcon />
              </SocialButton>
              <SocialButton href="mailto:support@cryptocfd.io" label="Email support">
                <Mail className="size-4" aria-hidden="true" />
              </SocialButton>
            </div>
          </div>

          {/* link columns */}
          <nav
            aria-label="Footer"
            className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-4 lg:col-span-8"
          >
            {COLUMNS.map((col) => (
              <div key={col.label}>
                <p className="font-mono text-[10.5px] tracking-[0.18em] text-zinc-500 uppercase">
                  {col.label}
                </p>
                <ul className="mt-5 space-y-3.5">
                  {col.links.map((l) => (
                    <li key={l.label}>
                      <Link
                        href={l.href}
                        className="group inline-flex items-center gap-2 text-[13.5px] text-zinc-400 transition-colors hover:text-white"
                      >
                        <span className="relative">
                          {l.label}
                          <span className="absolute inset-x-0 -bottom-0.5 h-px origin-left scale-x-0 bg-white/40 transition-transform duration-300 group-hover:scale-x-100" />
                        </span>
                        {l.badge ? (
                          <span className="rounded-full border border-white/10 bg-white/[0.04] px-1.5 py-px font-mono text-[9.5px] text-zinc-400">
                            {l.badge}
                          </span>
                        ) : null}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        {/* risk warning */}
        <div
          id="risk-warning"
          className="border-hairline flex gap-3.5 rounded-2xl border bg-white/[0.015] p-4 sm:p-5"
        >
          <TriangleAlert className="mt-0.5 size-4 shrink-0 text-amber-400/80" aria-hidden="true" />
          <p className="text-muted-foreground text-xs leading-relaxed">
            <span className="font-medium text-zinc-300">Risk warning.</span> CFDs are complex
            instruments and come with a high risk of losing money rapidly due to leverage. 76% of
            retail investor accounts lose money when trading CFDs. Consider whether you understand
            how CFDs work and whether you can afford to take the high risk of losing your money.
            CryptoCFD is a demo project and does not offer financial services.
          </p>
        </div>

        {/* bottom bar */}
        <div className="flex flex-col gap-4 py-8 font-mono text-[10.5px] tracking-[0.12em] text-zinc-500 uppercase md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} CryptoCFD</p>
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="text-zinc-600">Built on</span>
            {STACK.map((s, i) => (
              <span key={s} className="flex items-center gap-2">
                <span className="text-zinc-400">{s}</span>
                {i < STACK.length - 1 ? <span className="text-zinc-700">·</span> : null}
              </span>
            ))}
          </p>
          <ul className="flex gap-6">
            {LEGAL.map((l) => (
              <li key={l.label}>
                <a href={l.href} className="transition-colors hover:text-white">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </Container>

      {/* giant dot-matrix wordmark, bleeding off the bottom edge */}
      <div aria-hidden="true" className="relative -mt-2 overflow-hidden select-none">
        <p className="footer-wordmark font-display text-center text-[clamp(4.5rem,19vw,17rem)] leading-[0.8] font-semibold tracking-[-0.045em] whitespace-nowrap">
          CryptoCFD
        </p>
      </div>
    </footer>
  );
}

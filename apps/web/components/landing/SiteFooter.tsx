import type { ReactElement } from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { AsciiBackground } from '@/components/shared/AsciiBackground';
import { Container, Logo } from '@/components/shared/primitives';

const COLUMNS: Array<{ label: string; links: Array<{ label: string; href: string }> }> = [
  {
    label: 'Platform',
    links: [
      { label: 'Trading terminal', href: '/dashboard' },
      { label: 'Open an account', href: '/login' },
      { label: 'Account types', href: '/#pricing' },
      { label: 'Performance', href: '/#performance' },
      { label: 'FAQ', href: '/#faq' },
    ],
  },
  {
    label: 'Markets',
    links: [
      { label: 'Bitcoin CFDs', href: '/dashboard' },
      { label: 'Ethereum CFDs', href: '/dashboard' },
      { label: 'Solana CFDs', href: '/dashboard' },
      { label: 'Altcoin CFDs', href: '/dashboard' },
    ],
  },
  {
    label: 'Developers',
    links: [
      { label: 'Documentation', href: '/docs' },
      { label: 'API reference', href: '/docs#api-reference' },
      { label: 'Architecture', href: '/docs#architecture' },
      { label: 'Infrastructure', href: '/docs#infrastructure' },
    ],
  },
  {
    label: 'Company',
    links: [
      { label: 'About', href: '/#architecture' },
      { label: 'Traders', href: '/#testimonials' },
      { label: 'Contact', href: '/#faq' },
      { label: 'Risk disclosure', href: '#risk-warning' },
    ],
  },
];

const LEGAL = [
  { label: 'Privacy', href: '#' },
  { label: 'Terms', href: '#' },
  { label: 'Risk disclosure', href: '#risk-warning' },
];

/** Deterministic star field so server and client markup match. */
const STARS = Array.from({ length: 46 }, (_, i) => {
  const r1 = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1;
  const r2 = Math.abs(Math.sin(i * 78.233) * 12345.6789) % 1;
  const r3 = Math.abs(Math.sin(i * 39.425) * 9876.54321) % 1;
  return {
    left: `${(r1 * 100).toFixed(2)}%`,
    top: `${(r2 * 48).toFixed(2)}%`,
    size: r3 > 0.85 ? 2 : 1,
    delay: `${(r3 * 4).toFixed(2)}s`,
  };
});

export function SiteFooter(): ReactElement {
  return (
    <footer className="bg-background relative overflow-hidden">
      {/* ASCII terrain band */}
      <div className="relative h-[320px] sm:h-[420px] md:h-[520px]" aria-hidden="true">
        <div
          className="absolute inset-0"
          style={{
            maskImage:
              'linear-gradient(to bottom, transparent 0%, #000 20%, #000 52%, transparent 86%)',
            WebkitMaskImage:
              'linear-gradient(to bottom, transparent 0%, #000 20%, #000 52%, transparent 86%)',
          }}
        >
          {STARS.map((s, i) => (
            <span
              key={i}
              className="animate-pulse-soft absolute rounded-full bg-white"
              style={{
                left: s.left,
                top: s.top,
                width: s.size,
                height: s.size,
                animationDelay: s.delay,
              }}
            />
          ))}
          <AsciiBackground variant="terrain" cell={9} intensity={0.75} speed={0.6} />
        </div>
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
      </div>

      <Container className="relative -mt-14 sm:-mt-20">
        {/* Headline + CTA */}
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <h2 className="max-w-2xl font-mono text-[28px] leading-[1.15] font-light tracking-[-0.04em] text-balance text-white/40 sm:text-4xl md:text-5xl">
            Trade the <span className="text-white">markets</span> with the precision they demand
          </h2>
          <Link
            href="/login"
            className="inline-flex h-11 shrink-0 items-center justify-center gap-2 self-start rounded-lg bg-white px-5 text-sm font-medium text-black shadow-[0_8px_30px_-8px_rgba(255,255,255,0.35)] transition-colors hover:bg-zinc-200 focus-visible:ring-2 focus-visible:ring-white/40 focus-visible:outline-none md:mt-2"
          >
            Open an account <ArrowUpRight className="size-4" />
          </Link>
        </div>

        {/* Link columns */}
        <nav
          aria-label="Footer"
          className="mt-20 grid grid-cols-2 gap-x-6 gap-y-12 md:mt-28 md:grid-cols-4"
        >
          {COLUMNS.map((col) => (
            <div key={col.label}>
              <p className="text-muted-foreground font-mono text-[11px] tracking-[0.16em] uppercase">
                {col.label}
              </p>
              <ul className="mt-5 space-y-3">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <Link
                      href={l.href}
                      className="text-[13px] text-white/80 transition-colors hover:text-white"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        <div className="divider-glow mt-16 md:mt-20" />

        {/* Bottom row */}
        <div className="flex flex-col gap-5 py-8 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <Logo className="opacity-90" />
          </div>
          <p className="text-muted-foreground font-mono text-[11px] tracking-[0.14em] uppercase">
            © 2026 CryptoCFD. All rights reserved.
          </p>
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            {LEGAL.map((l) => (
              <li key={l.label}>
                <a
                  href={l.href}
                  className="text-muted-foreground font-mono text-[11px] tracking-[0.14em] uppercase transition-colors hover:text-white"
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* Risk warning */}
        <div
          id="risk-warning"
          className="border-hairline mb-10 rounded-2xl border bg-white/[0.015] p-5 text-xs leading-relaxed sm:p-6"
        >
          <p className="font-mono text-[11px] tracking-[0.14em] text-white/70 uppercase">
            Risk warning
          </p>
          <p className="text-muted-foreground mt-2">
            CFDs are complex instruments and come with a high risk of losing money rapidly due to
            leverage. 76% of retail investor accounts lose money when trading CFDs. You should
            consider whether you understand how CFDs work and whether you can afford to take the
            high risk of losing your money.
          </p>
        </div>
      </Container>
    </footer>
  );
}

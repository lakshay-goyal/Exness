'use client';

import { describeError } from '@repo/trading-client-state';
import { ArrowLeft, ArrowRight, Check, Loader2, Mail, ShieldCheck, Zap } from 'lucide-react';
import Link from 'next/link';
import type { CSSProperties, ReactElement, ReactNode } from 'react';
import { useState } from 'react';

import { GuestRoute } from '@/components/GuestRoute';
import { LineTerrain } from '@/components/shared/LineTerrain';
import { Eyebrow, Logo } from '@/components/shared/primitives';
import { requestLoginLink } from '@/lib/store/api';
import { cn } from '@/lib/utils';

/* ------------------------------------------------------------------ */
/* Right-hand visual panel                                             */
/* ------------------------------------------------------------------ */

function MiniSpark({ up, d }: { up: boolean; d: string }): ReactElement {
  const color = up ? 'var(--profit)' : 'var(--loss)';
  return (
    <svg viewBox="0 0 80 28" className="h-7 w-20" fill="none" aria-hidden="true">
      <path d={d} stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function TickerCard({
  sym,
  name,
  price,
  change,
  up,
  spark,
  className,
  style,
}: {
  sym: string;
  name: string;
  price: string;
  change: string;
  up: boolean;
  spark: string;
  className?: string;
  style?: CSSProperties;
}): ReactElement {
  return (
    <div
      className={cn(
        'glass animate-float absolute flex items-center gap-4 rounded-2xl p-3.5 pr-4 shadow-[0_24px_48px_-16px_rgb(0_0_0/0.9),inset_0_1px_0_rgb(255_255_255/0.06)]',
        className,
      )}
      style={style}
    >
      <span className="neu-sm flex size-9 items-center justify-center rounded-full text-xs font-semibold text-white">
        {sym.charAt(0)}
      </span>
      <span className="flex flex-col">
        <span className="text-xs font-medium text-white">
          {sym}
          <span className="text-zinc-500">/USDT</span>
        </span>
        <span className="text-[10px] text-zinc-500">{name}</span>
      </span>
      <MiniSpark up={up} d={spark} />
      <span className="flex flex-col items-end">
        <span className="tabular font-mono text-xs text-white">{price}</span>
        <span className={cn('tabular font-mono text-[10px]', up ? 'text-profit' : 'text-loss')}>
          {change}
        </span>
      </span>
    </div>
  );
}

function LoginVisual(): ReactElement {
  return (
    <div className="surface relative h-full overflow-hidden rounded-3xl" aria-hidden="true">
      <LineTerrain peakX={0.6} horizon={0.72} lines={200} peakHeight={1.1} seed={11} />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_90%_70%_at_50%_45%,transparent_40%,var(--surface-1)_100%)]" />
      <div className="from-surface-1 via-surface-1/85 absolute inset-x-0 bottom-0 h-[45%] bg-gradient-to-t to-transparent" />
      <div className="absolute top-[-8rem] left-1/2 h-72 w-[36rem] -translate-x-1/2 rounded-full bg-white/[0.06] blur-[100px]" />

      <TickerCard
        sym="BTC"
        name="Bitcoin"
        price="97,412.80"
        change="+2.41%"
        up
        spark="M2 22 C12 20 16 14 24 16 S38 8 46 11 S62 4 78 5"
        className="top-[14%] left-[9%]"
      />
      <TickerCard
        sym="ETH"
        name="Ethereum"
        price="3,642.15"
        change="+1.86%"
        up
        spark="M2 18 C10 22 18 12 26 15 S40 20 50 12 S66 9 78 7"
        className="top-[31%] right-[7%]"
        style={{ animationDelay: '-2s' }}
      />
      <TickerCard
        sym="XRP"
        name="Ripple"
        price="1.4382"
        change="-2.35%"
        up={false}
        spark="M2 6 C12 8 18 14 28 11 S42 18 52 17 S66 23 78 24"
        className="top-[49%] left-[14%]"
        style={{ animationDelay: '-4s' }}
      />

      <div className="absolute inset-x-0 bottom-0 p-10">
        <div className="glass mb-8 inline-flex items-center gap-3 rounded-2xl p-3 pr-4 shadow-[0_24px_48px_-16px_rgb(0_0_0/0.9)]">
          <span className="neu-sm text-profit flex size-8 items-center justify-center rounded-full">
            <Check className="size-4" />
          </span>
          <span>
            <span className="block text-xs font-medium text-white">Order filled · 4ms</span>
            <span className="tabular block font-mono text-[11px] text-zinc-400">
              BUY 0.25 BTC @ 97,380.20 · 20x
            </span>
          </span>
        </div>
        <h2 className="font-display text-gradient max-w-md text-3xl leading-tight font-medium tracking-[-0.03em] text-balance xl:text-4xl">
          Sub-10ms execution on 100+ crypto pairs.
        </h2>
        <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-xs text-zinc-400">
          <span className="inline-flex items-center gap-1.5">
            <Zap className="size-3.5" /> Event-driven engine
          </span>
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="size-3.5" /> TP / SL on every order
          </span>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Shell                                                               */
/* ------------------------------------------------------------------ */

function LoginShell({ children }: { children: ReactNode }): ReactElement {
  return (
    <div className="bg-background text-foreground relative grid min-h-[100svh] lg:grid-cols-2">
      <div className="relative flex min-h-[100svh] flex-col overflow-hidden px-4 py-5 sm:px-8 lg:px-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-[-10rem] left-1/2 h-80 w-[min(40rem,140vw)] -translate-x-1/2 rounded-full bg-white/[0.05] blur-[100px]"
        />
        <header className="relative flex items-center justify-between">
          <Logo />
          <Link
            href="/"
            className="text-muted-foreground inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-sm font-medium transition-colors hover:bg-white/[0.04] hover:text-white focus-visible:ring-2 focus-visible:ring-white/30 focus-visible:outline-none"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to home
          </Link>
        </header>

        <main className="relative flex flex-1 items-center justify-center py-12">
          <div className="w-full max-w-[400px]">{children}</div>
        </main>

        <footer className="relative text-center text-[11px] leading-relaxed text-zinc-600 lg:text-left">
          © {new Date().getFullYear()} CryptoCFD · CFDs are complex instruments and carry a high
          risk of losing money rapidly due to leverage.
        </footer>
      </div>

      <div className="hidden p-3 lg:block">
        <div className="sticky top-3 h-[calc(100svh-1.5rem)]">
          <LoginVisual />
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!email) return;

    setIsLoading(true);
    setError(null);

    try {
      await requestLoginLink(email);
      setIsSubmitted(true);
    } catch (loginError) {
      console.error('Login failed:', loginError);
      setError(describeError(loginError, 'Could not send the sign-in link. Please try again.'));
    } finally {
      setIsLoading(false);
    }
  };

  if (isSubmitted) {
    return (
      <GuestRoute>
        <LoginShell>
          <div className="surface animate-fade-up rounded-2xl p-6 text-center sm:p-8">
            <div
              className="relative mx-auto mb-6 flex size-24 items-center justify-center"
              aria-hidden="true"
            >
              <span className="absolute inset-0 rounded-full shadow-[inset_0_1px_0_rgb(255_255_255/0.06),inset_0_0_0_1px_rgb(255_255_255/0.04)]" />
              <span className="absolute inset-[18%] rounded-full shadow-[inset_0_1px_0_rgb(255_255_255/0.09),inset_0_0_0_1px_rgb(255_255_255/0.05)]" />
              <span className="neu relative flex size-12 items-center justify-center rounded-full text-white">
                <Mail className="size-5" strokeWidth={1.6} />
              </span>
              <span className="bg-profit absolute top-[22%] right-[22%] flex size-4 items-center justify-center rounded-full text-black shadow-[0_0_12px_var(--profit)]">
                <Check className="size-2.5" strokeWidth={3} />
              </span>
            </div>
            <h1 className="font-display text-gradient mb-3 text-3xl font-medium tracking-[-0.03em]">
              Check your email
            </h1>
            <p className="text-muted-foreground mb-8 text-sm leading-relaxed">
              We sent a sign-in link to{' '}
              <span className="text-foreground font-medium break-all">{email}</span>. Click the link
              to access your trading account.
            </p>
            <div className="flex flex-col gap-3">
              <button
                type="button"
                className="neu-sm neu-pressable text-foreground inline-flex h-11 w-full items-center justify-center rounded-full text-sm font-medium hover:text-white focus-visible:ring-2 focus-visible:ring-white/30 focus-visible:outline-none"
                onClick={() => {
                  setIsSubmitted(false);
                  setEmail('');
                }}
              >
                Use a different email
              </button>
              <Link
                href="/"
                className="inline-flex h-11 w-full items-center justify-center rounded-full bg-white text-sm font-medium text-black shadow-[0_0_0_1px_rgb(255_255_255/0.6),0_8px_24px_-8px_rgb(255_255_255/0.35)] transition-colors hover:bg-zinc-200 focus-visible:ring-2 focus-visible:ring-white/40 focus-visible:outline-none"
              >
                Back to home
              </Link>
            </div>
          </div>
        </LoginShell>
      </GuestRoute>
    );
  }

  return (
    <GuestRoute>
      <LoginShell>
        <div className="animate-fade-up mb-8 flex flex-col items-center text-center lg:items-start lg:text-left">
          <Eyebrow>Secure sign-in</Eyebrow>
          <h1 className="font-display text-gradient mt-5 text-4xl font-medium tracking-[-0.04em] md:text-5xl">
            Welcome back
          </h1>
          <p className="text-muted-foreground mt-3 text-base">
            Sign in with your email to continue trading.
          </p>
        </div>

        <div
          className="surface animate-fade-up rounded-2xl p-6 sm:p-7"
          style={{ animationDelay: '100ms' }}
        >
          <form
            onSubmit={(event) => {
              void handleSubmit(event);
            }}
            className="space-y-5"
          >
            <div className="space-y-2">
              <label htmlFor="email" className="text-sm font-medium text-zinc-200">
                Email address
              </label>
              <div className="neu-inset group flex h-12 items-center gap-3 rounded-xl px-4 transition-shadow focus-within:ring-1 focus-within:ring-white/15">
                <Mail
                  className="size-4 shrink-0 text-zinc-500 transition-colors group-focus-within:text-zinc-300"
                  aria-hidden="true"
                />
                <input
                  type="email"
                  id="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-full w-full min-w-0 bg-transparent text-[15px] text-white outline-none placeholder:text-zinc-600"
                  placeholder="you@example.com"
                  required
                  autoComplete="email"
                  autoFocus
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={!email || isLoading}
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-white text-[15px] font-medium text-black shadow-[0_0_0_1px_rgb(255_255_255/0.6),0_8px_24px_-8px_rgb(255_255_255/0.35)] transition-all duration-200 hover:bg-zinc-200 focus-visible:ring-2 focus-visible:ring-white/40 focus-visible:outline-none disabled:cursor-not-allowed disabled:bg-zinc-300 disabled:opacity-60 disabled:shadow-none"
            >
              {isLoading ? (
                <>
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  Sending link...
                </>
              ) : (
                <>
                  Continue with email
                  <ArrowRight className="size-4" aria-hidden="true" />
                </>
              )}
            </button>
            {error && (
              <p role="alert" className="text-loss text-center text-sm">
                {error}
              </p>
            )}
          </form>

          <div className="divider-glow my-6" />

          <p className="flex items-start gap-2.5 text-xs leading-relaxed text-zinc-500">
            <ShieldCheck className="mt-px size-4 shrink-0 text-zinc-400" aria-hidden="true" />
            No password needed — we&apos;ll email you a secure, single-use magic link.
          </p>
        </div>
      </LoginShell>
    </GuestRoute>
  );
};

export default Login;

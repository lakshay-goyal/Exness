import { ArrowRight, ArrowUpRight, BookOpen, Check } from 'lucide-react';
import type { ReactElement } from 'react';

import { ParticleWave } from '@/components/shared/ParticleWave';
import { Container, Eyebrow, PillButton } from '@/components/shared/primitives';
import { cn } from '@/lib/utils';

import { DashboardMock } from './hero/DashboardMock';

/* ------------------------------------------------------------------ */
/* Hero                                                                */
/* ------------------------------------------------------------------ */

const STATS = [
  { value: '$2.4B+', label: 'Daily volume' },
  { value: '50K+', label: 'Active traders' },
  { value: '100+', label: 'Crypto pairs' },
  { value: '1:100', label: 'Max leverage' },
] as const;

export function HeroSection(): ReactElement {
  return (
    <section
      aria-labelledby="hero-title"
      className="relative isolate overflow-hidden pt-32 pb-24 md:pt-40 md:pb-32"
    >
      {/* backdrop */}
      <div aria-hidden="true" className="absolute inset-x-0 top-0 -z-10 h-[100svh] min-h-[640px]">
        <div className="mask-fade-b absolute inset-0">
          <ParticleWave
            center={0.6}
            amplitude={0.15}
            density={1.6}
            intensity={1.3}
            guides={false}
          />
        </div>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_55%_at_50%_38%,var(--background)_20%,transparent_75%)]" />
        <div className="absolute top-[-12rem] left-1/2 h-[28rem] w-[min(56rem,120vw)] -translate-x-1/2 rounded-full bg-white/[0.06] blur-[120px]" />
      </div>

      <Container className="flex flex-col items-center text-center">
        <div className="animate-fade-up">
          <Eyebrow
            icon={
              <span className="relative flex size-1.5">
                <span className="bg-profit animate-pulse-soft absolute inset-0 rounded-full" />
                <span className="bg-profit relative size-1.5 rounded-full shadow-[0_0_8px_var(--profit)]" />
              </span>
            }
          >
            v1 engine live · sub-10ms execution
          </Eyebrow>
        </div>

        <h1
          id="hero-title"
          className="font-display text-gradient animate-fade-up mt-6 max-w-4xl text-[2.6rem] leading-[1.02] font-medium tracking-[-0.045em] text-balance sm:text-6xl md:text-7xl lg:text-[5.25rem]"
          style={{ animationDelay: '80ms' }}
        >
          Trade crypto CFDs at the speed of the order book
        </h1>

        <p
          className="text-muted-foreground animate-fade-up mt-6 max-w-xl text-base leading-relaxed text-pretty md:text-lg"
          style={{ animationDelay: '160ms' }}
        >
          Go long or short on 100+ crypto pairs with up to 1:100 leverage. An event-driven matching
          engine streams Binance prices straight into your positions — no wallets, no custody, just
          price action.
        </p>

        <div
          className="animate-fade-up mt-9 flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row"
          style={{ animationDelay: '240ms' }}
        >
          <PillButton href="/login" className="h-11 w-full px-6 sm:w-auto">
            Start trading free
            <ArrowRight className="size-4" aria-hidden="true" />
          </PillButton>
          <PillButton href="/docs" variant="ghost" className="h-11 w-full px-6 sm:w-auto">
            <BookOpen className="size-4" aria-hidden="true" />
            Read the docs
          </PillButton>
        </div>

        <dl
          className="animate-fade-up mt-14 grid w-full max-w-3xl grid-cols-2 gap-y-6 sm:grid-cols-4"
          style={{ animationDelay: '320ms' }}
        >
          {STATS.map((s, i) => (
            <div
              key={s.label}
              className={cn(
                'flex flex-col items-center gap-1 px-2',
                i > 0 && 'sm:border-hairline-strong sm:border-l',
                i % 2 === 1 && 'border-hairline-strong border-l sm:border-l',
              )}
            >
              <dt className="sr-only">{s.label}</dt>
              <dd className="font-display tabular text-2xl font-medium tracking-tight text-white md:text-3xl">
                {s.value}
              </dd>
              <dd className="text-muted-foreground text-xs">{s.label}</dd>
            </div>
          ))}
        </dl>

        {/* product mock */}
        <div
          className="animate-fade-up relative mt-16 w-full max-w-5xl md:mt-20"
          style={{ animationDelay: '420ms' }}
        >
          {/* glow behind */}
          <div
            aria-hidden="true"
            className="absolute -inset-x-10 -top-10 h-56 rounded-full bg-white/[0.07] blur-[90px]"
          />

          {/* floating notifications */}
          <div
            aria-hidden="true"
            className="glass animate-float absolute top-[64%] -left-4 z-20 hidden items-center gap-3 rounded-2xl p-3 pr-4 text-left shadow-[0_20px_40px_-12px_rgb(0_0_0/0.8)] lg:flex xl:-left-20"
          >
            <span className="neu-sm text-profit flex size-8 items-center justify-center rounded-full">
              <Check className="size-4" />
            </span>
            <span>
              <span className="block text-xs font-medium text-white">Order filled · 4ms</span>
              <span className="tabular block font-mono text-[11px] text-zinc-400">
                BUY 0.25 BTC @ 97,380.20
              </span>
            </span>
          </div>
          <div
            aria-hidden="true"
            className="glass animate-float absolute top-[54%] -right-4 z-20 hidden items-center gap-3 rounded-2xl p-3 pr-4 text-left shadow-[0_20px_40px_-12px_rgb(0_0_0/0.8)] lg:flex xl:-right-16"
            style={{ animationDelay: '-3s' }}
          >
            <span className="neu-sm flex size-8 items-center justify-center rounded-full text-white">
              <ArrowUpRight className="size-4" />
            </span>
            <span>
              <span className="block text-xs font-medium text-white">Take profit hit</span>
              <span className="text-profit tabular block font-mono text-[11px]">
                SOL/USDT +$2,840.94
              </span>
            </span>
          </div>

          <div className="[perspective:2200px]">
            <div
              className="relative [transform-origin:50%_0%] [transform:rotateX(14deg)] rounded-[20px] p-1.5 sm:p-2"
              style={{
                background:
                  'linear-gradient(180deg, rgb(255 255 255 / 0.10), rgb(255 255 255 / 0.02) 40%, rgb(255 255 255 / 0.01))',
                boxShadow:
                  'inset 0 1px 0 rgb(255 255 255 / 0.14), 0 0 0 1px rgb(255 255 255 / 0.06), 0 40px 120px -40px rgb(255 255 255 / 0.12), 0 50px 100px -30px rgb(0 0 0 / 0.9)',
              }}
            >
              {/* lit top edge */}
              <div
                aria-hidden="true"
                className="absolute inset-x-[15%] -top-px h-px bg-gradient-to-r from-transparent via-white/70 to-transparent"
              />
              <div role="img" aria-label="Preview of the CryptoCFD trading dashboard">
                <DashboardMock />
              </div>
            </div>
          </div>

          {/* fade into page */}
          <div
            aria-hidden="true"
            className="from-background via-background/80 pointer-events-none absolute inset-x-[-2rem] bottom-[-1px] z-10 h-2/5 bg-gradient-to-t to-transparent"
          />
        </div>
      </Container>
    </section>
  );
}

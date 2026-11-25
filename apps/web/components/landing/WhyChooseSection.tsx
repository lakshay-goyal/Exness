import type { ReactElement } from 'react';
import type { LucideIcon } from 'lucide-react';
import { Activity, Globe, Scale, ShieldCheck, Zap } from 'lucide-react';
import { Container, SectionHeading } from '@/components/shared/primitives';
import { cn } from '@/lib/utils';

const FEATURES: ReadonlyArray<{
  title: string;
  description: string;
  icon: LucideIcon;
}> = [
  { title: 'Low-latency engine', description: 'In-memory matching, sub-10ms fills.', icon: Zap },
  { title: '1:100 leverage', description: 'Size up with isolated margin.', icon: Scale },
  { title: 'Real-time prices', description: 'Binance ticks streamed live.', icon: Activity },
  { title: 'Risk controls', description: 'Take-profit & stop-loss built in.', icon: ShieldCheck },
  { title: '24/7 markets', description: 'Crypto never closes. Neither do we.', icon: Globe },
];

const RING_CSS = `
@keyframes wc-ripple {
  0% { transform: scale(0.55); opacity: 0; }
  25% { opacity: 0.9; }
  100% { transform: scale(1.18); opacity: 0; }
}
.wc-ripple { animation: wc-ripple 3.6s cubic-bezier(0.22, 1, 0.36, 1) infinite; }
`;

function RingedIcon({ icon: Icon, delay }: { icon: LucideIcon; delay: number }): ReactElement {
  return (
    <div className="relative flex size-28 items-center justify-center" aria-hidden="true">
      {/* faint outer guide ring, lit from the top */}
      <span
        className="absolute inset-0 rounded-full"
        style={{
          background: 'radial-gradient(circle at 50% 0%, rgb(255 255 255 / 0.035), transparent 62%)',
          boxShadow: 'inset 0 1px 0 rgb(255 255 255 / 0.06), inset 0 0 0 1px rgb(255 255 255 / 0.035)',
        }}
      />
      {/* travelling ripple */}
      <span
        className="wc-ripple absolute inset-0 rounded-full border border-white/10"
        style={{ animationDelay: `${delay}ms` }}
      />
      {/* recessed bowl the knob sits in, with fine machined grooves */}
      <span className="neu-inset absolute size-[74%] rounded-full" />
      <span
        className="absolute size-[68%] rounded-full"
        style={{
          background:
            'repeating-radial-gradient(circle, rgb(255 255 255 / 0.022) 0 0.5px, transparent 0.5px 3.5px)',
          maskImage: 'radial-gradient(circle, transparent 46%, #000 60%, #000 92%, transparent 100%)',
          WebkitMaskImage: 'radial-gradient(circle, transparent 46%, #000 60%, #000 92%, transparent 100%)',
        }}
      />
      {/* raised knob */}
      <span className="neu relative flex size-12 items-center justify-center rounded-full text-zinc-300 transition-[color,transform] duration-300 group-hover:-translate-y-px group-hover:text-white">
        <Icon className="size-[18px] drop-shadow-[0_1px_0_rgb(0_0_0/0.7)]" strokeWidth={1.6} />
      </span>
    </div>
  );
}

export function WhyChooseSection(): ReactElement {
  return (
    <section id="features" className="relative scroll-mt-24 overflow-hidden py-24 md:py-32">
      <style>{RING_CSS}</style>

      {/* faint starfield */}
      <div
        aria-hidden="true"
        className="bg-dots mask-radial pointer-events-none absolute inset-0 opacity-50"
      />

      <Container className="relative">
        {/* glowing arc over the heading */}
        <div className="relative mx-auto max-w-4xl pt-14 md:pt-20">
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-44">
            <div className="absolute top-6 left-1/2 h-28 w-2/3 -translate-x-1/2 rounded-[100%] bg-white/[0.07] blur-3xl" />
            <svg
              viewBox="0 0 800 170"
              preserveAspectRatio="none"
              className="absolute inset-0 h-full w-full overflow-visible"
            >
              <defs>
                <linearGradient id="wc-arc" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#fff" stopOpacity="0" />
                  <stop offset="30%" stopColor="#fff" stopOpacity="0.35" />
                  <stop offset="50%" stopColor="#fff" stopOpacity="0.95" />
                  <stop offset="70%" stopColor="#fff" stopOpacity="0.35" />
                  <stop offset="100%" stopColor="#fff" stopOpacity="0" />
                </linearGradient>
                <linearGradient id="wc-arc-fill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#fff" stopOpacity="0.05" />
                  <stop offset="100%" stopColor="#fff" stopOpacity="0" />
                </linearGradient>
                <filter id="wc-arc-blur" x="-10%" y="-50%" width="120%" height="200%">
                  <feGaussianBlur stdDeviation="6" />
                </filter>
              </defs>
              <path d="M20,170 Q400,-20 780,170 Z" fill="url(#wc-arc-fill)" />
              <path
                d="M20,170 Q400,-20 780,170"
                fill="none"
                stroke="url(#wc-arc)"
                strokeWidth="6"
                filter="url(#wc-arc-blur)"
                opacity="0.6"
              />
              <path
                d="M20,170 Q400,-20 780,170"
                fill="none"
                stroke="url(#wc-arc)"
                strokeWidth="1.2"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
          </div>

          <SectionHeading
            className="relative"
            eyebrow="Why CryptoCFD"
            title="Built for traders who measure in milliseconds"
            description="Everything you need to speculate on crypto price moves — fast execution, deep leverage and guard-rails — without ever touching a wallet."
          />
        </div>

        <ul className="mt-14 grid grid-cols-2 gap-3 sm:gap-4 md:mt-16 lg:grid-cols-5">
          {FEATURES.map((f, i) => (
            <li
              key={f.title}
              className={cn(
                'surface surface-hover group flex min-h-[15rem] flex-col items-center justify-between rounded-2xl px-4 pt-7 pb-6 text-center hover:-translate-y-0.5 sm:min-h-[16.5rem]',
                i === FEATURES.length - 1 && 'col-span-2 lg:col-span-1',
              )}
            >
              <RingedIcon icon={f.icon} delay={i * 600} />
              <div className="flex flex-col items-center gap-1.5">
                <h3 className="font-display text-[15px] leading-snug font-medium tracking-tight text-balance text-zinc-100">
                  {f.title}
                </h3>
                <p className="text-muted-foreground min-h-[2.5rem] max-w-[12rem] text-xs leading-relaxed text-balance">
                  {f.description}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}

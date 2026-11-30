import { Activity, Globe, Scale, ShieldCheck, Zap } from 'lucide-react';
import type { ReactElement } from 'react';

import { Container, SectionHeading } from '@/components/shared/primitives';

import { AlwaysOnVisual } from './why-choose/AlwaysOnVisual';
import { FeatureCard, MOTION_CSS } from './why-choose/FeatureCard';
import { LatencyVisual } from './why-choose/LatencyVisual';
import { LeverageVisual } from './why-choose/LeverageVisual';
import { RealtimeVisual } from './why-choose/RealtimeVisual';
import { RiskVisual } from './why-choose/RiskVisual';

/* ------------------------------------------------------------------ */
/* Section                                                             */
/* ------------------------------------------------------------------ */

export function WhyChooseSection(): ReactElement {
  return (
    <section id="features" className="relative scroll-mt-24 overflow-hidden py-24 md:py-32">
      <style>{MOTION_CSS}</style>

      {/* faint starfield */}
      <div
        aria-hidden="true"
        className="bg-dots mask-radial pointer-events-none absolute inset-0 opacity-50"
      />

      <Container className="relative max-w-7xl">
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

        <ul className="mt-14 grid grid-cols-1 gap-4 md:mt-20 md:grid-cols-2 lg:grid-cols-6 lg:gap-5">
          <FeatureCard
            className="lg:col-span-3"
            icon={Zap}
            title="Low-latency engine"
            metric="<10ms"
            metricNote="order to fill"
            description="Orders are matched in memory, not in a database round-trip — so the price you click is the price you get."
          >
            <LatencyVisual />
          </FeatureCard>

          <FeatureCard
            className="lg:col-span-3"
            icon={Scale}
            title="1:100 leverage"
            metric="100×"
            metricNote="max leverage"
            description="Size up to 100× with isolated margin per position, so one bad trade never drains the rest of your account."
          >
            <LeverageVisual />
          </FeatureCard>

          <FeatureCard
            className="lg:col-span-2"
            icon={Activity}
            title="Real-time prices"
            metric="Live"
            metricNote="tick stream"
            description="Binance ticks streamed straight to your chart and order ticket."
          >
            <RealtimeVisual />
          </FeatureCard>

          <FeatureCard
            className="lg:col-span-2"
            icon={ShieldCheck}
            title="Risk controls"
            metric="TP/SL"
            metricNote="on every ticket"
            description="Set take-profit and stop-loss when you open — the engine closes for you."
          >
            <RiskVisual />
          </FeatureCard>

          <FeatureCard
            className="md:col-span-2 lg:col-span-2"
            icon={Globe}
            title="24/7 markets"
            metric="24/7"
            metricNote="365 days"
            description="Crypto never closes. Neither do we — no weekends, no closing bell."
          >
            <AlwaysOnVisual />
          </FeatureCard>
        </ul>
      </Container>
    </section>
  );
}

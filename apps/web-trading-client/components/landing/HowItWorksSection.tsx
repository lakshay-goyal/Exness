'use client';

import type { ReactElement } from 'react';

import { Container, SectionHeading } from '@/components/shared/primitives';

import { CreateAccountMock } from './how-it-works/CreateAccountMock';
import { FundWalletMock } from './how-it-works/FundWalletMock';
import { PickMarketMock } from './how-it-works/PickMarketMock';
import { PlaceTradeMock } from './how-it-works/PlaceTradeMock';
import { StepCard } from './how-it-works/StepCard';

/* ------------------------------------------------------------------ */
/* Section                                                             */
/* ------------------------------------------------------------------ */

export function HowItWorksSection(): ReactElement {
  return (
    <section id="how-it-works" className="relative scroll-mt-24 py-24 md:py-32">
      <Container className="max-w-7xl">
        <SectionHeading
          eyebrow="Create · Fund · Pick · Trade"
          title="How it works"
          description="From email to your first filled order in under a minute. No KYC queues, no wallet set-up."
        />

        <ol className="mt-14 grid gap-4 md:mt-20 lg:grid-cols-2 lg:gap-5">
          <StepCard
            step={1}
            title="Create account"
            description="Drop your email and we send a one-tap magic link. No passwords to forget."
          >
            <CreateAccountMock />
          </StepCard>
          <StepCard
            step={2}
            title="Fund wallet"
            description="Start with $5,000 demo credit or top up in USDT over TRC-20 or ERC-20."
          >
            <FundWalletMock />
          </StepCard>
          <StepCard
            step={3}
            title="Pick a market"
            description="Browse 100+ live crypto pairs, streamed tick by tick from Binance."
          >
            <PickMarketMock />
          </StepCard>
          <StepCard
            step={4}
            title="Place a trade"
            description="Go long or short with leverage — take-profit and stop-loss in the same ticket."
            interactive
          >
            <PlaceTradeMock />
          </StepCard>
        </ol>
      </Container>
    </section>
  );
}

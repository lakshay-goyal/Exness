import type { ReactElement } from 'react';

import { ArchitectureShowcase } from '@/components/landing/ArchitectureShowcase';
import { BentoSection } from '@/components/landing/BentoSection';
import { FaqSection } from '@/components/landing/FaqSection';
import { HeroSection } from '@/components/landing/HeroSection';
import { HowItWorksSection } from '@/components/landing/HowItWorksSection';
import { LogoStrip } from '@/components/landing/LogoStrip';
import { MarketsSection } from '@/components/landing/MarketsSection';
import { OfferingsSection } from '@/components/landing/OfferingsSection';
import { PerformanceSection } from '@/components/landing/PerformanceSection';
import { PricingSection } from '@/components/landing/PricingSection';
import { SiteFooter } from '@/components/landing/SiteFooter';
import { TestimonialsSection } from '@/components/landing/TestimonialsSection';
import { WhyChooseSection } from '@/components/landing/WhyChooseSection';
import { Navbar } from '@/components/navigation/Navbar';

export default function Page(): ReactElement {
  return (
    <div className="bg-background text-foreground relative min-h-screen overflow-x-clip">
      <Navbar />
      <main>
        <HeroSection />
        <LogoStrip />
        <WhyChooseSection />
        <BentoSection />
        <HowItWorksSection />
        <OfferingsSection />
        <MarketsSection />
        <PerformanceSection />
        <ArchitectureShowcase />
        <PricingSection />
        <TestimonialsSection />
        <FaqSection />
      </main>
      <SiteFooter />
    </div>
  );
}

import type { ReactElement } from 'react';
import { Navbar } from '@/components/Navbar';
import { HeroSection } from '@/components/landing/HeroSection';
import { LogoStrip } from '@/components/landing/LogoStrip';
import { WhyChooseSection } from '@/components/landing/WhyChooseSection';
import { BentoSection } from '@/components/landing/BentoSection';
import { HowItWorksSection } from '@/components/landing/HowItWorksSection';
import { OfferingsSection } from '@/components/landing/OfferingsSection';
import { MarketsSection } from '@/components/landing/MarketsSection';
import { PerformanceSection } from '@/components/landing/PerformanceSection';
import { ArchitectureShowcase } from '@/components/landing/ArchitectureShowcase';
import { PricingSection } from '@/components/landing/PricingSection';
import { TestimonialsSection } from '@/components/landing/TestimonialsSection';
import { FaqSection } from '@/components/landing/FaqSection';
import { SiteFooter } from '@/components/landing/SiteFooter';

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

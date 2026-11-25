import type { ReactElement } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Container, Eyebrow } from '@/components/shared/primitives';
import { DocsMobileNav, DocsSidebar } from '@/components/docs/DocsSidebar';
import { DocsOverview } from '@/components/docs/DocsOverview';
import { DocsArchitecture } from '@/components/docs/DocsArchitecture';
import { DocsInfrastructure } from '@/components/docs/DocsInfrastructure';
import { DocsEndpoints } from '@/components/docs/DocsEndpoints';
import { DocsApiReference } from '@/components/docs/DocsApiReference';
import { DocSection } from '@/components/docs/DocSection';
import { SiteFooter } from '@/components/landing/SiteFooter';

export default function DocsPage(): ReactElement {
  return (
    <div className="bg-background text-foreground relative min-h-screen overflow-x-clip">
      <Navbar />

      {/* Header band */}
      <header className="border-hairline relative overflow-hidden border-b pt-32 pb-14 md:pt-40 md:pb-20">
        <div className="bg-grid mask-fade-b pointer-events-none absolute inset-0 opacity-70" />
        <div className="pointer-events-none absolute top-10 left-1/2 h-64 w-[min(680px,90vw)] -translate-x-1/2 rounded-full bg-white/[0.05] blur-3xl" />
        <Container className="relative">
          <Link
            href="/"
            className="text-muted-foreground inline-flex items-center gap-1.5 text-xs transition-colors hover:text-white"
          >
            <ArrowLeft className="size-3.5" /> Back to home
          </Link>
          <div className="mt-6 flex flex-col gap-5">
            <Eyebrow className="self-start">Developer documentation</Eyebrow>
            <h1 className="font-display text-gradient max-w-3xl text-4xl font-medium tracking-[-0.035em] text-balance sm:text-5xl md:text-6xl">
              Build on the CryptoCFD engine
            </h1>
            <p className="text-muted-foreground max-w-2xl text-base leading-relaxed text-pretty md:text-lg">
              Architecture, infrastructure deep-dives and every REST endpoint — plus an interactive
              explorer to send real requests against the API.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <a
                href="#api-reference"
                className="inline-flex h-10 items-center gap-2 rounded-full bg-white px-5 text-sm font-medium text-black transition-colors hover:bg-zinc-200"
              >
                Open API explorer <ArrowUpRight className="size-4" />
              </a>
              <a
                href="#architecture"
                className="neu-sm neu-pressable inline-flex h-10 items-center rounded-full px-5 text-sm font-medium text-white"
              >
                Architecture
              </a>
            </div>
          </div>
        </Container>
      </header>

      <Container className="py-12 md:py-16">
        <DocsMobileNav />
        <div className="grid gap-12 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-16">
          <DocsSidebar />
          <main className="flex max-w-4xl min-w-0 flex-col gap-20 md:gap-24">
            <DocsOverview />
            <DocsArchitecture />
            <DocsInfrastructure />
            <DocsEndpoints />
            <DocSection
              id="api-reference"
              index={5}
              title="Interactive API reference"
              description="Every API exposed in this environment — explore schemas, inspect examples and send live requests. Powered by Scalar."
            >
              <DocsApiReference />
            </DocSection>
          </main>
        </div>
      </Container>

      <SiteFooter />
    </div>
  );
}

import { ArrowDown, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import type { ReactElement } from 'react';

import { CodeBlock } from '@/components/docs/CodeBlock';
import { DocsArchitecture } from '@/components/docs/DocsArchitecture';
import { DocsEndpoints } from '@/components/docs/DocsEndpoints';
import { DocsInfrastructure } from '@/components/docs/DocsInfrastructure';
import { DocsOverview } from '@/components/docs/DocsOverview';
import { DocsMobileNav, DocsSidebar } from '@/components/docs/DocsSidebar';
import { getEndpointGroups } from '@/components/docs/endpoint-data';
import { SiteFooter } from '@/components/landing/SiteFooter';
import { Navbar } from '@/components/navigation/Navbar';
import { ArchitectureDiagram } from '@/components/shared/ArchitectureDiagram';
import { ParticleWave } from '@/components/shared/ParticleWave';
import { Container, Eyebrow } from '@/components/shared/primitives';

function quickstart(): string {
  const all = getEndpointGroups().flatMap((g) => g.endpoints);
  const curl = (id: string): string => all.find((e) => e.id === id)?.curl ?? '';
  return [
    '# 1 · request a magic sign-in link',
    curl('post-auth-login'),
    '',
    '# 2 · open a leveraged position',
    curl('post-trade-create'),
    '',
    '# 3 · check your balance',
    curl('get-balance'),
  ].join('\n');
}

export default function DocsPage(): ReactElement {
  return (
    <div className="bg-background text-foreground relative min-h-screen overflow-x-clip">
      <Navbar />

      {/* Header band */}
      <header className="relative overflow-hidden pt-32 pb-14 md:pt-40 md:pb-20">
        <div className="mask-fade-b pointer-events-none absolute inset-0 opacity-60">
          <ParticleWave center={0.78} amplitude={0.08} density={0.8} intensity={0.75} />
        </div>
        <div className="from-background pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t" />
        <Container className="relative">
          <Link
            href="/"
            className="text-muted-foreground inline-flex items-center gap-1.5 text-xs transition-colors hover:text-white"
          >
            <ArrowLeft className="size-3.5" /> Back to home
          </Link>
          <div className="mt-6 grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-14">
            <div className="flex flex-col gap-5">
              <Eyebrow className="self-start">Developer documentation</Eyebrow>
              <h1 className="font-display text-gradient max-w-3xl text-4xl font-medium tracking-[-0.035em] text-balance sm:text-5xl md:text-6xl">
                Build on the CryptoCFD engine
              </h1>
              <p className="text-muted-foreground max-w-xl text-base leading-relaxed text-pretty md:text-lg">
                How the platform is wired, why it was rebuilt, and every REST endpoint — with
                request bodies, responses and copy-ready commands.
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <a
                  href="#api-endpoints"
                  className="inline-flex h-10 items-center gap-2 rounded-full bg-white px-5 text-sm font-medium text-black transition-colors hover:bg-zinc-200"
                >
                  API reference <ArrowDown className="size-4" />
                </a>
                <a
                  href="#topology"
                  className="neu-sm neu-pressable inline-flex h-10 items-center rounded-full px-5 text-sm font-medium text-white"
                >
                  System topology
                </a>
              </div>
            </div>
            <div className="surface ring-gradient relative min-w-0 rounded-2xl p-2 shadow-[0_40px_90px_-40px_rgba(0,0,0,0.9)]">
              <CodeBlock title="Quickstart" lang="bash" code={quickstart()} wrap />
            </div>
          </div>
        </Container>
      </header>

      {/* Full-width topology */}
      <Container className="relative">
        <section id="topology" className="scroll-mt-24">
          <ArchitectureDiagram caption="system topology · v1" />
        </section>
      </Container>

      <Container className="py-16 md:py-24">
        <DocsMobileNav />
        <div className="grid gap-12 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-16">
          <DocsSidebar />
          <main className="flex max-w-4xl min-w-0 flex-col gap-20 md:gap-24">
            <DocsOverview />
            <DocsArchitecture />
            <DocsInfrastructure />
            <DocsEndpoints />
          </main>
        </div>
      </Container>

      <SiteFooter />
    </div>
  );
}

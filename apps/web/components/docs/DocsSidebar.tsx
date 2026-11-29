'use client';

import { ArrowUpRight, BookOpen } from 'lucide-react';
import Link from 'next/link';
import type { ReactElement } from 'react';
import { useEffect, useRef, useState } from 'react';

import type { DocSectionId } from '@/components/docs/DocSection';
import { DOC_SECTIONS, ENDPOINT_GROUPS, groupSlug } from '@/components/docs/DocSection';
import { cn } from '@/lib/utils';

function useActiveSection(): DocSectionId {
  const [active, setActive] = useState<DocSectionId>('overview');

  useEffect(() => {
    const els = DOC_SECTIONS.map((s) => document.getElementById(s.id)).filter(
      (el): el is HTMLElement => el !== null,
    );
    if (els.length === 0) return;

    const visible = new Map<string, boolean>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) visible.set(e.target.id, e.isIntersecting);
        const first = DOC_SECTIONS.find((s) => visible.get(s.id));
        if (first) setActive(first.id);
      },
      { rootMargin: '-96px 0px -55% 0px', threshold: 0 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return active;
}

/** Mobile / tablet: sticky horizontal chip rail. Place outside the grid so it can stick. */
export function DocsMobileNav(): ReactElement {
  const active = useActiveSection();
  const railRef = useRef<HTMLElement | null>(null);

  // Keep the active chip visible inside the rail (horizontal scroll only — never the page).
  useEffect(() => {
    const rail = railRef.current;
    const chip = rail?.querySelector<HTMLElement>(`a[href="#${active}"]`);
    if (!rail || !chip) return;
    const target = chip.offsetLeft - (rail.clientWidth - chip.offsetWidth) / 2;
    rail.scrollTo({ left: Math.max(0, target), behavior: 'smooth' });
  }, [active]);

  return (
    <div className="glass sticky top-16 z-30 -mx-4 mb-10 border-x-0 px-4 py-2.5 sm:-mx-6 sm:px-6 lg:hidden">
      <nav
        ref={railRef}
        aria-label="Documentation sections"
        className="mask-fade-x relative -mx-1 overflow-x-auto"
      >
        <ul className="flex w-max gap-1.5 px-1">
          {DOC_SECTIONS.map((s) => (
            <li key={s.id}>
              <a
                href={`#${s.id}`}
                aria-current={active === s.id ? 'location' : undefined}
                className={cn(
                  'inline-flex h-8 items-center rounded-full px-3 text-xs font-medium whitespace-nowrap transition-colors',
                  active === s.id
                    ? 'bg-white text-black'
                    : 'text-muted-foreground hover:text-white',
                )}
              >
                {s.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}

/** Desktop: sticky table of contents with active-section highlight. */
export function DocsSidebar(): ReactElement {
  const active = useActiveSection();

  return (
    <aside className="hidden lg:block">
      <div className="sticky top-28 flex flex-col gap-6">
        <div className="flex items-center gap-2.5">
          <span className="neu-sm flex size-8 items-center justify-center rounded-lg">
            <BookOpen className="size-4 text-white/85" />
          </span>
          <div className="leading-tight">
            <p className="text-sm font-medium text-white">Documentation</p>
            <p className="text-muted-foreground font-mono text-[10px] tracking-wider uppercase">
              v1 · REST
            </p>
          </div>
        </div>

        <nav aria-label="Documentation sections">
          <p className="text-muted-foreground mb-3 font-mono text-[10px] tracking-[0.16em] uppercase">
            On this page
          </p>
          <ul className="border-hairline relative space-y-0.5 border-l">
            {DOC_SECTIONS.map((s, i) => {
              const on = active === s.id;
              return (
                <li key={s.id} className="relative">
                  <span
                    className={cn(
                      'absolute top-1.5 bottom-1.5 -left-px w-px transition-colors duration-300',
                      on ? 'bg-white' : 'bg-transparent',
                    )}
                  />
                  <a
                    href={`#${s.id}`}
                    aria-current={on ? 'location' : undefined}
                    className={cn(
                      'flex items-center gap-3 rounded-r-lg py-2 pr-3 pl-4 text-sm transition-colors duration-200',
                      on ? 'bg-white/[0.04] text-white' : 'text-muted-foreground hover:text-white',
                    )}
                  >
                    <span className="font-mono text-[10px] opacity-60">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    {s.label}
                  </a>
                  {s.id === 'api-endpoints' ? (
                    <ul className="mt-0.5 mb-1 space-y-px pl-4">
                      {ENDPOINT_GROUPS.map((g) => (
                        <li key={g}>
                          <a
                            href={`#${groupSlug(g)}`}
                            className="text-muted-foreground flex items-center gap-2 rounded-md py-1.5 pl-6 text-[13px] transition-colors hover:text-white"
                          >
                            <span className="size-1 rounded-full bg-white/20" />
                            {g}
                          </a>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="surface rounded-2xl p-4">
          <p className="text-sm font-medium text-white">Ready to trade?</p>
          <p className="text-muted-foreground mt-1 text-xs leading-relaxed">
            Everything here powers the live terminal.
          </p>
          <Link
            href="/login"
            className="mt-3 inline-flex h-8 items-center gap-1.5 rounded-full bg-white px-3.5 text-xs font-medium text-black transition-colors hover:bg-zinc-200"
          >
            Open an account <ArrowUpRight className="size-3.5" />
          </Link>
        </div>
      </div>
    </aside>
  );
}

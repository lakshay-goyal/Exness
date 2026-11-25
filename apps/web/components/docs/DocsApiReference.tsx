'use client';

import type { ReactElement } from 'react';
import dynamic from 'next/dynamic';
import { openapiSpec } from '@/lib/openapi-spec';
import '@scalar/api-reference-react/style.css';

// Scalar touches `window` on mount, so render it client-only.
const ApiReferenceReact = dynamic(
  () => import('@scalar/api-reference-react').then((m) => m.ApiReferenceReact),
  {
    ssr: false,
    loading: () => (
      <div
        className="flex h-[600px] flex-col gap-4 p-6"
        aria-busy="true"
        aria-label="Loading API reference"
      >
        <div className="h-6 w-1/3 animate-pulse rounded-md bg-white/[0.05]" />
        <div className="h-4 w-2/3 animate-pulse rounded-md bg-white/[0.04]" />
        <div className="mt-4 grid flex-1 gap-4 md:grid-cols-[220px_1fr]">
          <div className="hidden animate-pulse rounded-xl bg-white/[0.03] md:block" />
          <div className="animate-pulse rounded-xl bg-white/[0.03]" />
        </div>
      </div>
    ),
  },
);

const SCALAR_CSS = `
.dark-mode {
  --scalar-background-1: #0c0c10;
  --scalar-background-2: #121217;
  --scalar-background-3: #18181e;
  --scalar-border-color: rgba(255, 255, 255, 0.08);
  --scalar-color-1: #f4f4f5;
  --scalar-color-2: #a1a1aa;
  --scalar-color-3: #71717a;
  --scalar-radius: 10px;
  --scalar-radius-lg: 14px;
}
`;

/** Interactive OpenAPI explorer (Scalar). Shown to every visitor on /docs. */
export function DocsApiReference(): ReactElement {
  return (
    <div className="border-hairline-strong relative overflow-hidden rounded-2xl border bg-[#0c0c10] shadow-[0_30px_80px_-30px_rgba(0,0,0,0.8)]">
      <div className="border-hairline flex items-center justify-between gap-3 border-b px-4 py-2.5">
        <div className="flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-white/15" />
          <span className="size-2 rounded-full bg-white/10" />
          <span className="size-2 rounded-full bg-white/5" />
        </div>
        <span className="text-muted-foreground truncate font-mono text-[10px] tracking-wider uppercase">
          openapi {openapiSpec.openapi} · powered by scalar
        </span>
      </div>
      <div className="[--scalar-custom-header-height:0px]">
        <ApiReferenceReact
          configuration={{
            spec: {
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              content: openapiSpec as any,
            },
            theme: 'deepSpace',
            darkMode: true,
            forceDarkModeState: 'dark',
            showSidebar: true,
            hideDarkModeToggle: true,
            customCss: SCALAR_CSS,
          }}
        />
      </div>
    </div>
  );
}

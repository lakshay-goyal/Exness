import type { ReactElement } from 'react';
import { Lock } from 'lucide-react';
import { DocSection, MethodBadge } from '@/components/docs/DocSection';
import { openapiSpec } from '@/lib/openapi-spec';

const CATEGORY_COPY: Record<string, string> = {
  Authentication: 'Login, email verification, mobile session tokens and PIN management.',
  'Market Data': 'Supported assets, live prices, candlestick data and aggregate refresh.',
  'User Profile': 'Authenticated balance retrieval for the trading dashboard.',
  'Trading Operations': 'Create, list open, close orders and closed order history.',
  General: 'Service health and liveness.',
};

interface Endpoint {
  method: string;
  path: string;
  summary: string;
  secured: boolean;
}

function groupEndpoints(): Array<{ tag: string; endpoints: Endpoint[] }> {
  const groups = new Map<string, Endpoint[]>();
  for (const [path, ops] of Object.entries(openapiSpec.paths)) {
    for (const [method, op] of Object.entries(ops)) {
      const tag = op.tags?.[0] ?? 'General';
      // No per-operation override → inherits the global bearerAuth requirement.
      const secured =
        op.security === undefined ||
        (Array.isArray(op.security) ? op.security.length > 0 : op.security);
      const list = groups.get(tag) ?? [];
      list.push({ method, path, summary: op.summary, secured });
      groups.set(tag, list);
    }
  }
  const order = ['Authentication', 'Market Data', 'User Profile', 'Trading Operations', 'General'];
  const rank = (t: string): number => {
    const i = order.indexOf(t);
    return i === -1 ? order.length : i;
  };
  return [...groups.entries()]
    .sort(([a], [b]) => rank(a) - rank(b))
    .map(([tag, endpoints]) => ({ tag, endpoints }));
}

export function DocsEndpoints(): ReactElement {
  const groups = groupEndpoints();
  const base = openapiSpec.servers[0]?.url ?? '/api/v1';

  return (
    <DocSection
      id="api-endpoints"
      index={4}
      title="API endpoints"
      description="Every route exposed by the Backend API, grouped by domain. Paths are relative to the base URL; locked routes require an authenticated session."
    >
      <div className="grid gap-4">
        {groups.map(({ tag, endpoints }) => (
          <article key={tag} className="surface overflow-hidden rounded-2xl">
            <header className="border-hairline flex flex-wrap items-start justify-between gap-3 border-b p-5 sm:px-6">
              <div className="min-w-0">
                <h3 className="text-base font-medium text-white">{tag}</h3>
                {CATEGORY_COPY[tag] ? (
                  <p className="text-muted-foreground mt-1 text-sm">{CATEGORY_COPY[tag]}</p>
                ) : null}
              </div>
              <span className="border-hairline-strong text-muted-foreground rounded-full border px-2.5 py-1 font-mono text-[10px] tracking-wider uppercase">
                {endpoints.length} {endpoints.length === 1 ? 'endpoint' : 'endpoints'}
              </span>
            </header>
            <ul className="divide-hairline divide-y">
              {endpoints.map((e) => (
                <li
                  key={`${e.method}-${e.path}`}
                  className="flex flex-col gap-2 px-5 py-3 transition-colors hover:bg-white/[0.02] sm:flex-row sm:items-center sm:gap-4 sm:px-6"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <MethodBadge method={e.method} />
                    <code className="truncate font-mono text-[13px] text-white">
                      <span className="text-muted-foreground">{base}</span>
                      {e.path}
                    </code>
                    {e.secured ? (
                      <Lock
                        className="text-muted-foreground size-3 shrink-0"
                        aria-label="Requires auth"
                      />
                    ) : null}
                  </div>
                  <span className="text-muted-foreground text-sm sm:ml-auto sm:text-right">
                    {e.summary}
                  </span>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
      <p className="text-muted-foreground mt-6 text-sm">
        Want to send real requests? Jump to the{' '}
        <a
          href="#api-reference"
          className="text-white underline decoration-white/30 underline-offset-4 hover:decoration-white"
        >
          interactive API reference
        </a>
        .
      </p>
    </DocSection>
  );
}

import type { ReactElement, ReactNode } from 'react';
import { ChevronDown, KeyRound, Link2, Lock, Package } from 'lucide-react';
import { Code, DocSection, MethodBadge } from '@/components/docs/DocSection';
import { CodeBlock } from '@/components/docs/CodeBlock';
import { BASE_URL, GROUP_COPY, getEndpointGroups } from '@/components/docs/endpoint-data';
import type { Endpoint, Field } from '@/components/docs/endpoint-data';
import { cn } from '@/lib/utils';

function statusTone(code: string): string {
  if (code.startsWith('2')) return 'border-emerald-400/25 bg-emerald-400/10 text-emerald-300';
  if (code.startsWith('4')) return 'border-amber-400/25 bg-amber-400/10 text-amber-300';
  return 'border-rose-400/25 bg-rose-400/10 text-rose-300';
}

function SubHeading({ children }: { children: ReactNode }): ReactElement {
  return (
    <p className="text-muted-foreground mb-2.5 font-mono text-[10px] tracking-[0.16em] uppercase">
      {children}
    </p>
  );
}

function FieldList({ fields }: { fields: Field[] }): ReactElement {
  return (
    <ul className="divide-hairline border-hairline divide-y rounded-xl border">
      {fields.map((f) => (
        <li key={`${f.location ?? 'body'}-${f.name}`} className="flex flex-col gap-1 px-3.5 py-3">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <code className="font-mono text-[12.5px] text-white">{f.name}</code>
            <span className="text-muted-foreground font-mono text-[11px] break-all">{f.type}</span>
            {f.location ? (
              <span className="text-muted-foreground border-hairline-strong rounded border px-1.5 font-mono text-[9.5px] tracking-wider uppercase">
                {f.location}
              </span>
            ) : null}
            {f.required ? (
              <span className="font-mono text-[9.5px] tracking-wider text-amber-300/90 uppercase">
                required
              </span>
            ) : null}
          </div>
          {f.description ? (
            <p className="text-muted-foreground text-[13px] leading-relaxed">{f.description}</p>
          ) : null}
        </li>
      ))}
    </ul>
  );
}

function EndpointItem({ e }: { e: Endpoint }): ReactElement {
  const ok = e.responses.find((r) => r.code.startsWith('2') && r.example !== undefined);
  return (
    <details
      id={e.id}
      className="group surface scroll-mt-32 overflow-hidden rounded-2xl transition-shadow open:shadow-[0_30px_70px_-40px_rgba(0,0,0,0.9)] lg:scroll-mt-24"
    >
      <summary className="flex cursor-pointer list-none items-center gap-3 px-4 py-3.5 transition-colors select-none hover:bg-white/[0.02] sm:px-5 [&::-webkit-details-marker]:hidden">
        <MethodBadge method={e.method} />
        <code className="min-w-0 truncate font-mono text-[13px] text-white">{e.path}</code>
        {e.secured ? (
          <Lock className="text-muted-foreground size-3 shrink-0" aria-label="Requires auth" />
        ) : null}
        <span className="text-muted-foreground ml-auto hidden truncate text-sm md:block">
          {e.summary}
        </span>
        <ChevronDown className="text-muted-foreground ml-auto size-4 shrink-0 transition-transform duration-300 group-open:rotate-180 md:ml-0" />
      </summary>

      <div className="border-hairline grid gap-6 border-t p-4 sm:p-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
        <div className="flex min-w-0 flex-col gap-6">
          <div>
            <h4 className="text-[15px] font-medium text-white">{e.summary}</h4>
            <p className="text-muted-foreground mt-1.5 text-sm leading-relaxed">{e.description}</p>
            {e.secured ? (
              <p className="text-muted-foreground mt-3 inline-flex items-center gap-1.5 text-xs">
                <KeyRound className="size-3.5" /> Requires a bearer token
              </p>
            ) : null}
          </div>
          {e.params.length > 0 ? (
            <div>
              <SubHeading>Parameters</SubHeading>
              <FieldList fields={e.params} />
            </div>
          ) : null}
          {e.body.length > 0 ? (
            <div>
              <SubHeading>Request body</SubHeading>
              <FieldList fields={e.body} />
            </div>
          ) : null}
          <div>
            <SubHeading>Responses</SubHeading>
            <ul className="flex flex-col gap-2">
              {e.responses.map((r) => (
                <li key={r.code} className="flex items-start gap-2.5 text-[13px]">
                  <span
                    className={cn(
                      'mt-px inline-flex w-10 shrink-0 justify-center rounded-md border py-0.5 font-mono text-[10.5px] font-semibold',
                      statusTone(r.code),
                    )}
                  >
                    {r.code}
                  </span>
                  <span className="text-muted-foreground leading-relaxed">{r.description}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="flex min-w-0 flex-col gap-3">
          <CodeBlock title="Request" lang="bash" code={e.curl} wrap />
          {ok ? (
            <CodeBlock
              title="Response"
              lang="json"
              code={JSON.stringify(ok.example, null, 2)}
              meta={
                <span className="font-mono text-[10px] text-emerald-300/90">{ok.code}</span>
              }
            />
          ) : null}
        </div>
      </div>
    </details>
  );
}

export function DocsEndpoints(): ReactElement {
  const groups = getEndpointGroups();
  const total = groups.reduce((n, g) => n + g.endpoints.length, 0);

  const facts = [
    {
      icon: Link2,
      title: 'Base URL',
      body: (
        <>
          Every route lives under <Code>{BASE_URL}</Code> on the Backend host.
        </>
      ),
    },
    {
      icon: KeyRound,
      title: 'Authentication',
      body: (
        <>
          Routes marked <Lock className="inline size-3 -translate-y-px" /> need{' '}
          <Code>Authorization: Bearer &lt;JWT&gt;</Code>.
        </>
      ),
    },
    {
      icon: Package,
      title: 'Envelope',
      body: (
        <>
          JSON responses share <Code>{'{ success, data, message }'}</Code>.
        </>
      ),
    },
  ];

  return (
    <DocSection
      id="api-endpoints"
      index={4}
      title="API reference"
      description={`All ${total} routes exposed by the Backend, grouped by domain. Open any endpoint for its parameters, request body, response codes and a copy-ready curl command.`}
    >
      <div className="grid gap-3 sm:grid-cols-3">
        {facts.map(({ icon: Icon, title, body }) => (
          <div key={title} className="surface flex flex-col gap-3 rounded-2xl p-4">
            <span className="neu-sm flex size-8 items-center justify-center rounded-lg">
              <Icon className="size-3.5 text-white/85" />
            </span>
            <div>
              <p className="text-sm font-medium text-white">{title}</p>
              <p className="text-muted-foreground mt-1 text-[13px] leading-relaxed">{body}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-12 flex flex-col gap-12">
        {groups.map(({ tag, slug, endpoints }) => (
          <section key={tag} id={slug} className="scroll-mt-32 lg:scroll-mt-24">
            <header className="mb-4 flex flex-wrap items-end justify-between gap-3">
              <div className="min-w-0">
                <h3 className="text-lg font-medium tracking-tight text-white">{tag}</h3>
                {GROUP_COPY[tag] ? (
                  <p className="text-muted-foreground mt-1 text-sm">{GROUP_COPY[tag]}</p>
                ) : null}
              </div>
              <span className="border-hairline-strong text-muted-foreground rounded-full border px-2.5 py-1 font-mono text-[10px] tracking-wider uppercase">
                {endpoints.length} {endpoints.length === 1 ? 'endpoint' : 'endpoints'}
              </span>
            </header>
            <div className="flex flex-col gap-2.5">
              {endpoints.map((e) => (
                <EndpointItem key={e.id} e={e} />
              ))}
            </div>
          </section>
        ))}
      </div>
    </DocSection>
  );
}

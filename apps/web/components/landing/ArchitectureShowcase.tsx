import type { ReactElement } from 'react';
import { ArrowRight, Boxes, Database, RotateCcw } from 'lucide-react';
import { Container, PillButton, SectionHeading } from '@/components/shared/primitives';

/* ------------------------------------------------------------------
 * Flow diagram (SVG). Coordinates live in a 960×400 viewBox.
 * ------------------------------------------------------------------ */
interface FlowNode {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  title: string;
  sub: string;
  sub2?: string;
  emphasis?: boolean;
}

const NODES: FlowNode[] = [
  { id: 'client', x: 20, y: 170, w: 140, h: 60, title: 'Client', sub: 'web · mobile' },
  { id: 'api', x: 200, y: 170, w: 140, h: 60, title: 'Backend API', sub: 'stateless · REST' },
  {
    id: 'redis',
    x: 380,
    y: 160,
    w: 180,
    h: 80,
    title: 'Redis Streams',
    sub: 'stream:exness',
    sub2: 'stream:exnessReceive',
  },
  {
    id: 'engine',
    x: 620,
    y: 170,
    w: 140,
    h: 60,
    title: 'Engine',
    sub: 'in-memory state',
    emphasis: true,
  },
  { id: 'binance', x: 620, y: 30, w: 140, h: 60, title: 'Binance WS', sub: 'price feed' },
  {
    id: 'snap',
    x: 800,
    y: 164,
    w: 140,
    h: 72,
    title: 'Snapshots',
    sub: 'MongoDB',
    sub2: '< 500ms recovery',
  },
  { id: 'worker', x: 620, y: 310, w: 140, h: 60, title: 'DBstorage', sub: 'persistence worker' },
  { id: 'db', x: 380, y: 310, w: 180, h: 60, title: 'PostgreSQL', sub: 'Orders · users · ledger' },
];

interface FlowEdge {
  d: string;
  label?: { x: number; y: number; text: string };
  dur: string;
  delay?: string;
}

const EDGES: FlowEdge[] = [
  { d: 'M160,200 L200,200', dur: '1.6s' },
  { d: 'M340,190 L380,190', dur: '1.4s', label: { x: 360, y: 150, text: 'XADD' } },
  { d: 'M380,212 L340,212', dur: '1.4s', delay: '0.7s' },
  { d: 'M560,190 L620,190', dur: '1.4s', delay: '0.3s' },
  { d: 'M620,212 L560,212', dur: '1.4s', delay: '1s' },
  { d: 'M690,90 L690,170', dur: '1.2s', label: { x: 702, y: 134, text: 'ticks' } },
  { d: 'M760,200 L800,200', dur: '2.4s' },
  { d: 'M690,230 L690,310', dur: '1.8s', delay: '0.4s' },
  { d: 'M620,340 L560,340', dur: '1.8s', delay: '0.9s' },
  { d: 'M270,230 L270,340 L380,340', dur: '2.2s', label: { x: 282, y: 300, text: 'auth · users' } },
];

function FlowDiagram(): ReactElement {
  return (
    <svg
      viewBox="0 0 960 400"
      className="h-auto w-full"
      role="img"
      aria-label="Client calls the Backend API, which publishes orders to Redis stream:exness. The in-memory Engine consumes them, receives Binance price ticks, writes snapshots and replies on stream:exnessReceive. A DBstorage worker persists to PostgreSQL."
    >
      <defs>
        <linearGradient id="arch-node" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.06" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0.015" />
        </linearGradient>
        <linearGradient id="arch-node-hot" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0.03" />
        </linearGradient>
        <radialGradient id="arch-glow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
      </defs>

      <circle cx="690" cy="200" r="120" fill="url(#arch-glow)" />

      {/* edges */}
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        {EDGES.map((e) => (
          <g key={e.d}>
            <path d={e.d} stroke="rgb(255 255 255 / 0.08)" strokeWidth="1" />
            <path
              d={e.d}
              stroke="rgb(255 255 255 / 0.45)"
              strokeWidth="1.2"
              className="animate-dash"
            />
            <circle r="2.6" fill="#fff">
              <animateMotion
                dur={e.dur}
                begin={e.delay ?? '0s'}
                repeatCount="indefinite"
                path={e.d}
                keyPoints="0;1"
                keyTimes="0;1"
                calcMode="linear"
              />
              <animate
                attributeName="opacity"
                values="0;1;1;0"
                keyTimes="0;0.15;0.85;1"
                dur={e.dur}
                begin={e.delay ?? '0s'}
                repeatCount="indefinite"
              />
            </circle>
            {e.label ? (
              <text
                x={e.label.x}
                y={e.label.y}
                fill="#8b8b94"
                fontSize="10"
                fontFamily="var(--font-mono-face), ui-monospace, monospace"
                letterSpacing="0.08em"
              >
                {e.label.text.toUpperCase()}
              </text>
            ) : null}
          </g>
        ))}
      </g>

      {/* nodes */}
      {NODES.map((n) => (
        <g key={n.id}>
          <rect x={n.x} y={n.y} width={n.w} height={n.h} rx="14" fill="#0c0c10" />
          <rect
            x={n.x + 0.5}
            y={n.y + 0.5}
            width={n.w - 1}
            height={n.h - 1}
            rx="13.5"
            fill={n.emphasis ? 'url(#arch-node-hot)' : 'url(#arch-node)'}
            stroke={n.emphasis ? 'rgb(255 255 255 / 0.32)' : 'rgb(255 255 255 / 0.12)'}
            strokeWidth="1"
          />
          <text
            x={n.x + n.w / 2}
            y={n.y + n.h / 2 - (n.sub2 ? 10 : 3)}
            textAnchor="middle"
            fill="#fafafa"
            fontSize="14"
            fontWeight="500"
          >
            {n.title}
          </text>
          <text
            x={n.x + n.w / 2}
            y={n.y + n.h / 2 + (n.sub2 ? 8 : 15)}
            textAnchor="middle"
            fill="#8b8b94"
            fontSize="10.5"
            fontFamily="var(--font-mono-face), ui-monospace, monospace"
          >
            {n.sub}
            {n.sub2 ? (
              <tspan x={n.x + n.w / 2} dy="14">
                {n.sub2}
              </tspan>
            ) : null}
          </text>
          {n.emphasis ? (
            <circle
              cx={n.x + n.w - 12}
              cy={n.y + 12}
              r="3"
              fill="#34d399"
              className="animate-pulse-soft"
            />
          ) : null}
        </g>
      ))}
    </svg>
  );
}

/** Vertical version of the topology for narrow screens. */
const MOBILE_STEPS: Array<{ title: string; sub: string; edge?: string; side?: string[] }> = [
  { title: 'Client', sub: 'web · mobile', edge: 'REST' },
  { title: 'Backend API', sub: 'stateless · REST', edge: 'XADD stream:exness' },
  { title: 'Redis Streams', sub: 'stream:exness ⇄ stream:exnessReceive', edge: 'consume' },
  {
    title: 'Engine',
    sub: 'in-memory state',
    edge: 'persist',
    side: ['Binance WS ticks', 'MongoDB snapshots'],
  },
  { title: 'DBstorage', sub: 'persistence worker', edge: 'write' },
  { title: 'PostgreSQL', sub: 'Orders · users · ledger' },
];

function MobileFlow(): ReactElement {
  return (
    <ol className="flex flex-col p-5 md:hidden" aria-label="System topology">
      {MOBILE_STEPS.map((s) => (
        <li key={s.title} className="flex flex-col items-center">
          <div
            className={
              s.title === 'Engine'
                ? 'w-full rounded-2xl border border-white/30 bg-white/[0.06] px-4 py-3 text-center'
                : 'border-hairline-strong w-full rounded-2xl border bg-white/[0.025] px-4 py-3 text-center'
            }
          >
            <p className="text-sm font-medium text-white">{s.title}</p>
            <p className="text-muted-foreground mt-0.5 font-mono text-[10.5px] break-words">
              {s.sub}
            </p>
            {s.side ? (
              <div className="mt-2.5 flex flex-wrap justify-center gap-1.5">
                {s.side.map((x) => (
                  <span
                    key={x}
                    className="border-hairline-strong text-muted-foreground rounded-full border px-2 py-0.5 font-mono text-[10px]"
                  >
                    {x}
                  </span>
                ))}
              </div>
            ) : null}
          </div>
          {s.edge ? (
            <div className="relative flex h-11 w-full justify-center">
              <svg width="2" height="44" aria-hidden="true">
                <line
                  x1="1"
                  y1="0"
                  x2="1"
                  y2="44"
                  stroke="rgb(255 255 255 / 0.45)"
                  className="animate-dash"
                />
              </svg>
              <span className="text-muted-foreground absolute top-1/2 left-1/2 ml-3 -translate-y-1/2 font-mono text-[10px] tracking-wider whitespace-nowrap uppercase">
                {s.edge}
              </span>
            </div>
          ) : null}
        </li>
      ))}
    </ol>
  );
}

const DEEP_DIVES = [
  {
    icon: Boxes,
    tag: '01 · Engine',
    title: 'Decoupled matching engine',
    body: 'The Backend stays stateless and horizontally scalable. All order books, margins and liquidations live in an isolated in-memory Engine process.',
  },
  {
    icon: Database,
    tag: '02 · Streams',
    title: 'Redis Streams as the broker',
    body: (
      <>
        Orders are appended to{' '}
        <code className="neu-inset rounded-md px-1.5 py-0.5 font-mono text-[11px] text-white">
          stream:exness
        </code>{' '}
        and results come back on{' '}
        <code className="neu-inset rounded-md px-1.5 py-0.5 font-mono text-[11px] text-white">
          stream:exnessReceive
        </code>{' '}
        — asynchronous, ordered and replayable.
      </>
    ),
  },
  {
    icon: RotateCcw,
    tag: '03 · Recovery',
    title: 'Snapshots & persistence',
    body: 'A DBstorage worker writes orders and balances to PostgreSQL, while Engine snapshots stored in MongoDB bring a cold restart back online in under 500 ms.',
  },
] as const;

export function ArchitectureShowcase(): ReactElement {
  return (
    <section id="architecture" className="relative scroll-mt-20 py-24 md:py-32">
      <div className="bg-grid mask-radial pointer-events-none absolute inset-0 opacity-60" />
      <Container className="relative">
        <SectionHeading
          eyebrow="Architecture"
          title="From monolith to event-driven core"
          description="v0 kept everything in a single Node.js process. v1 splits the API, a Redis Streams broker and an in-memory Engine — so a crash never takes your balance with it."
        >
          <div className="mt-2 flex flex-wrap items-center justify-center gap-2 font-mono text-[11px] tracking-wider uppercase">
            <span className="border-hairline-strong text-muted-foreground rounded-full border px-3 py-1 line-through decoration-white/30">
              v0 · monolith
            </span>
            <ArrowRight className="text-muted-foreground size-3.5" />
            <span className="rounded-full border border-white/25 bg-white/[0.06] px-3 py-1 text-white">
              v1 · event-driven
            </span>
          </div>
        </SectionHeading>

        <div className="surface ring-gradient relative mt-14 overflow-hidden rounded-3xl md:mt-20">
          <div className="border-hairline flex items-center justify-between gap-4 border-b px-5 py-3">
            <div className="flex items-center gap-1.5">
              <span className="size-2.5 rounded-full bg-white/15" />
              <span className="size-2.5 rounded-full bg-white/10" />
              <span className="size-2.5 rounded-full bg-white/5" />
            </div>
            <span className="text-muted-foreground font-mono text-[11px] tracking-wider uppercase">
              system topology · v1
            </span>
            <span className="text-profit inline-flex items-center gap-1.5 font-mono text-[11px] tracking-wider uppercase">
              <span className="bg-profit animate-pulse-soft size-1.5 rounded-full" /> live
            </span>
          </div>
          <div className="hidden p-8 md:block">
            <FlowDiagram />
          </div>
          <MobileFlow />
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {DEEP_DIVES.map(({ icon: Icon, tag, title, body }) => (
            <article
              key={tag}
              className="surface surface-hover flex flex-col gap-4 rounded-2xl p-6"
            >
              <div className="flex items-center justify-between">
                <span className="neu-sm flex size-9 items-center justify-center rounded-xl">
                  <Icon className="size-4 text-white/80" />
                </span>
                <span className="text-muted-foreground font-mono text-[11px] tracking-wider uppercase">
                  {tag}
                </span>
              </div>
              <h3 className="text-base font-medium text-white">{title}</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">{body}</p>
            </article>
          ))}
        </div>

        <div className="mt-10 flex justify-center">
          <PillButton href="/docs" variant="ghost">
            Read the full docs <ArrowRight className="size-4" />
          </PillButton>
        </div>
      </Container>
    </section>
  );
}

import { ArrowRight } from 'lucide-react';
import type { ReactElement } from 'react';

import { cn } from '@/lib/utils';

/* ------------------------------------------------------------------
 * System topology, redrawn from the project's architecture sketch
 * (public/ExnessArchitecture.png). Coordinates live in a 1240×800
 * viewBox and keep the sketch's layout: FrontEnd top-left, the
 * BidAsk WS cluster top-centre, the market-data pipeline on the right,
 * Backend in the middle and the Engine / persistence path below it.
 * ------------------------------------------------------------------ */

const MONO = 'var(--font-mono-face), ui-monospace, monospace';

const TONE = {
  service: { stroke: 'rgb(255 255 255 / 0.16)', fill: 'url(#arch-node)', text: '#fafafa' },
  hot: { stroke: 'rgb(255 255 255 / 0.36)', fill: 'url(#arch-node-hot)', text: '#ffffff' },
  queue: { stroke: 'rgb(255 255 255 / 0.14)', fill: '#0f0f13', text: '#c4c4cc' },
  warm: { stroke: 'rgb(251 191 36 / 0.38)', fill: 'rgb(251 191 36 / 0.07)', text: '#fcd34d' },
  store: { stroke: 'rgb(52 211 153 / 0.45)', fill: 'rgb(52 211 153 / 0.07)', text: '#a7f3d0' },
  worker: { stroke: 'rgb(251 191 36 / 0.34)', fill: 'rgb(251 191 36 / 0.05)', text: '#fde68a' },
  snapshot: { stroke: 'rgb(251 113 133 / 0.5)', fill: 'rgb(251 113 133 / 0.09)', text: '#fecdd3' },
  external: { stroke: 'rgb(255 255 255 / 0.3)', fill: '#0c0c10', text: '#e4e4e7' },
} as const;

/* ---------------------------- primitives ---------------------------- */

function Box({
  x,
  y,
  w,
  h,
  title,
  sub,
  sub2,
  hot,
  dot,
  size = 14,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  title: string;
  sub?: string;
  sub2?: string;
  hot?: boolean;
  dot?: boolean;
  size?: number;
}): ReactElement {
  const t = hot ? TONE.hot : TONE.service;
  const cx = x + w / 2;
  const lines = sub2 ? 2 : sub ? 1 : 0;
  const titleY = y + h / 2 + 5 - lines * 8;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="14" fill="#0c0c10" />
      <rect
        x={x + 0.5}
        y={y + 0.5}
        width={w - 1}
        height={h - 1}
        rx="13.5"
        fill={t.fill}
        stroke={t.stroke}
      />
      {/* top bevel highlight */}
      <path
        d={`M${x + 14},${y + 1} H${x + w - 14}`}
        stroke="rgb(255 255 255 / 0.14)"
        strokeLinecap="round"
      />
      <text x={cx} y={titleY} textAnchor="middle" fill={t.text} fontSize={size} fontWeight="500">
        {title}
      </text>
      {sub ? (
        <text
          x={cx}
          y={titleY + 17}
          textAnchor="middle"
          fill="#8b8b94"
          fontSize="10"
          fontFamily={MONO}
        >
          {sub}
          {sub2 ? (
            <tspan x={cx} dy="13">
              {sub2}
            </tspan>
          ) : null}
        </text>
      ) : null}
      {dot ? (
        <circle cx={x + w - 12} cy={y + 12} r="3" fill="#34d399" className="animate-pulse-soft" />
      ) : null}
    </g>
  );
}

function Queue({
  x,
  y,
  w,
  h = 32,
  label = 'Queue',
  warm,
}: {
  x: number;
  y: number;
  w: number;
  h?: number;
  label?: string;
  warm?: boolean;
}): ReactElement {
  const t = warm ? TONE.warm : TONE.queue;
  const cy = y + h / 2;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={h / 2} fill="#0c0c10" />
      <rect
        x={x + 0.5}
        y={y + 0.5}
        width={w - 1}
        height={h - 1}
        rx={h / 2 - 0.5}
        fill={t.fill}
        stroke={t.stroke}
      />
      {/* message slots */}
      {[0, 1, 2].map((i) => (
        <rect
          key={i}
          x={x + 13 + i * 6}
          y={cy - 5}
          width="3"
          height="10"
          rx="1"
          fill={warm ? 'rgb(251 191 36 / 0.55)' : 'rgb(255 255 255 / 0.4)'}
          opacity={1 - i * 0.28}
        />
      ))}
      <text
        x={x + 36 + (w - 36) / 2 - 4}
        y={cy + 3.5}
        textAnchor="middle"
        fill={t.text}
        fontSize="10"
        letterSpacing="0.12em"
        fontFamily={MONO}
      >
        {label.toUpperCase()}
      </text>
    </g>
  );
}

function Cylinder({
  x,
  y,
  w,
  h,
  title,
  sub,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  title: string;
  sub?: string;
}): ReactElement {
  const ry = 7;
  const t = TONE.store;
  const body = `M${x},${y + ry} A${w / 2},${ry} 0 0 0 ${x + w},${y + ry} V${y + h - ry} A${w / 2},${ry} 0 0 1 ${x},${y + h - ry} Z`;
  return (
    <g>
      <path d={body} fill="#0c0c10" />
      <path d={body} fill={t.fill} stroke={t.stroke} />
      <ellipse
        cx={x + w / 2}
        cy={y + ry}
        rx={w / 2}
        ry={ry}
        fill="rgb(52 211 153 / 0.12)"
        stroke={t.stroke}
      />
      <text
        x={x + w / 2}
        y={y + h / 2 + (sub ? 6 : 9)}
        textAnchor="middle"
        fill={t.text}
        fontSize="12.5"
        fontWeight="500"
      >
        {title}
      </text>
      {sub ? (
        <text
          x={x + w / 2}
          y={y + h / 2 + 20}
          textAnchor="middle"
          fill="#6ee7b7"
          fillOpacity="0.6"
          fontSize="9.5"
          fontFamily={MONO}
        >
          {sub}
        </text>
      ) : null}
    </g>
  );
}

function Circle({
  cx,
  cy,
  r,
  title,
  sub,
  kind,
}: {
  cx: number;
  cy: number;
  r: number;
  title: string;
  sub?: string;
  kind: 'worker' | 'external';
}): ReactElement {
  const t = TONE[kind];
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill="#0c0c10" />
      <circle
        cx={cx}
        cy={cy}
        r={r - 0.5}
        fill={t.fill}
        stroke={t.stroke}
        strokeDasharray={kind === 'external' ? '3 4' : undefined}
      />
      <text
        x={cx}
        y={cy + (sub ? -1 : 4)}
        textAnchor="middle"
        fill={t.text}
        fontSize="12"
        fontWeight="500"
      >
        {title}
      </text>
      {sub ? (
        <text
          x={cx}
          y={cy + 14}
          textAnchor="middle"
          fill="#8b8b94"
          fontSize="9.5"
          fontFamily={MONO}
        >
          {sub}
        </text>
      ) : null}
    </g>
  );
}

function Edge({
  d,
  dur,
  delay = '0s',
  dim,
}: {
  d: string;
  dur: string;
  delay?: string;
  dim?: boolean;
}): ReactElement {
  return (
    <g>
      <path d={d} stroke="rgb(255 255 255 / 0.07)" strokeWidth="1" />
      <path
        d={d}
        stroke={dim ? 'rgb(255 255 255 / 0.28)' : 'rgb(255 255 255 / 0.48)'}
        strokeWidth="1.15"
        className="animate-dash"
        markerEnd="url(#arch-arrow)"
      />
      <circle r="2.4" fill="#fff">
        <animateMotion dur={dur} begin={delay} repeatCount="indefinite" path={d} />
        <animate
          attributeName="opacity"
          values="0;1;1;0"
          keyTimes="0;0.12;0.85;1"
          dur={dur}
          begin={delay}
          repeatCount="indefinite"
        />
      </circle>
    </g>
  );
}

function Label({
  x,
  y,
  children,
  anchor = 'start',
}: {
  x: number;
  y: number;
  children: string;
  anchor?: 'start' | 'middle' | 'end';
}): ReactElement {
  return (
    <text
      x={x}
      y={y}
      textAnchor={anchor}
      fill="#8b8b94"
      fontSize="10.5"
      letterSpacing="0.1em"
      fontFamily={MONO}
    >
      {children.toUpperCase()}
    </text>
  );
}

/* ------------------------------ diagram ------------------------------ */

function TopologySvg(): ReactElement {
  return (
    <svg
      viewBox="0 0 1240 800"
      className="h-auto w-full"
      role="img"
      aria-label="FrontEnd calls the Backend. Binance ticks reach the Price Poller, which publishes bid/ask through Pub/Sub to a cluster of WS servers streaming to the FrontEnd, feeds the engine queue, and batches candles into TimescaleDB. The Backend sends /trade, /balance and /open through a queue to the in-memory Engine and gets results back on another queue. The Engine sends users and closed orders through a queue to DB storage, which writes the DB that serves /close data. Engine state is snapshotted. Signup and trade events go through a queue to Email and SMS workers, and transactions go through a queue to a transaction creator."
    >
      <defs>
        <linearGradient id="arch-node" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.06" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0.012" />
        </linearGradient>
        <linearGradient id="arch-node-hot" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0.025" />
        </linearGradient>
        <radialGradient id="arch-glow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
        <marker
          id="arch-arrow"
          viewBox="0 0 10 10"
          refX="9"
          refY="5"
          markerWidth="7"
          markerHeight="7"
          orient="auto-start-reverse"
        >
          <path
            d="M1,1.5 L9,5 L1,8.5"
            fill="none"
            stroke="rgb(255 255 255 / 0.7)"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </marker>
      </defs>

      {/* soft light behind the core services */}
      <circle cx="470" cy="378" r="150" fill="url(#arch-glow)" />
      <circle cx="440" cy="635" r="130" fill="url(#arch-glow)" />

      {/* ---------- groups ---------- */}
      <g>
        <rect
          x="320.5"
          y="40.5"
          width="360"
          height="232"
          rx="20"
          fill="rgb(255 255 255 / 0.015)"
          stroke="rgb(255 255 255 / 0.1)"
          strokeDasharray="4 5"
        />
        <Label x={340} y={30}>
          BidAsk value · WS cluster
        </Label>
        <rect
          x="900.5"
          y="300.5"
          width="250"
          height="320"
          rx="20"
          fill="rgb(255 255 255 / 0.015)"
          stroke="rgb(255 255 255 / 0.1)"
          strokeDasharray="4 5"
        />
        <Label x={920} y={290}>
          DB · market data
        </Label>
      </g>

      {/* ---------- edges (drawn under nodes) ---------- */}
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        {/* price fan-out */}
        <Edge d="M1170,364 L1059,364" dur="1.4s" />
        <Edge d="M925,350 L638,210" dur="2.4s" delay="0.3s" />
        <Edge d="M566,208 L484,208" dur="1.2s" delay="0.9s" />
        <Edge d="M350,200 L234,122" dur="1.6s" delay="1.3s" />
        {/* candles pipeline */}
        <Edge d="M990,388 L990,410" dur="0.9s" />
        <Edge d="M990,438 L990,460" dur="0.9s" delay="0.45s" />
        <Edge d="M1040,510 C1040,532 1070,530 1070,548" dur="1.1s" delay="0.6s" />
        <Edge d="M1070,598 L1070,656" dur="1.2s" delay="0.2s" />
        <Edge d="M958,684 L574,408" dur="3s" delay="0.5s" dim />
        {/* prices into the engine queue */}
        <Edge d="M925,384 C880,560 700,560 574,503" dur="2.6s" delay="0.8s" dim />
        {/* client */}
        <Edge d="M200,150 L396,338" dur="2s" />
        {/* notifications + transactions */}
        <Edge d="M570,392 L616,392" dur="1s" />
        <Edge d="M750,384 L783,359" dur="1s" delay="0.5s" />
        <Edge d="M750,400 L783,426" dur="1s" delay="0.7s" />
        <Edge d="M370,402 L314,434" dur="1.2s" delay="0.2s" />
        <Edge d="M190,446 L142,446" dur="0.9s" delay="0.6s" />
        {/* order path */}
        <Edge d="M500,416 L508,482" dur="1.1s" />
        <Edge d="M505,518 L476,586" dur="1.1s" delay="0.55s" />
        <Edge d="M400,590 L372,522" dur="1.1s" delay="1.1s" />
        <Edge d="M372,486 L414,420" dur="1.1s" delay="1.6s" />
        {/* snapshots */}
        <Edge d="M545,518 L664,656" dur="1.8s" delay="0.4s" dim />
        <Edge d="M540,640 L634,684" dur="1.4s" delay="0.9s" dim />
        <Edge d="M380,754 L652,708" dur="2s" delay="1.2s" dim />
        {/* persistence */}
        <Edge d="M390,680 L344,736" dur="1.2s" delay="0.3s" />
        <Edge d="M250,752 L204,722" dur="1s" delay="0.9s" />
        <Edge d="M130,680 L130,638" dur="0.9s" delay="1.3s" />
        <Edge d="M152,570 L376,418" dur="2s" delay="0.2s" />
      </g>

      {/* ---------- edge labels ---------- */}
      <Label x={1114} y={354} anchor="middle">
        ticks
      </Label>
      <Label x={712} y={270} anchor="middle">
        bid / ask
      </Label>
      <Label x={300} y={292} anchor="end">
        REST
      </Label>
      <Label x={685} y={366} anchor="middle">
        signup · trade exec
      </Label>
      <Label x={522} y={448}>
        /trade
      </Label>
      <Label x={522} y={460}>
        /balance
      </Label>
      <Label x={522} y={472}>
        /open
      </Label>
      <Label x={690} y={554} anchor="middle">
        prices
      </Label>
      <Label x={870} y={604}>
        candles
      </Label>
      <Label x={372} y={712}>
        users · close orders
      </Label>
      <Label x={262} y={484} anchor="end">
        /close data
      </Label>

      {/* ---------- nodes ---------- */}
      <Box x={40} y={40} w={194} h={110} title="FrontEnd" sub="web · mobile" hot size={17} />

      {/* WS cluster */}
      <Box x={350} y={84} w={134} h={40} title="WS" size={12.5} />
      <Box x={350} y={136} w={134} h={40} title="WS" size={12.5} />
      <Box x={350} y={188} w={134} h={40} title="WS" size={12.5} hot dot />
      <g>
        <path d="M600,174 L634,208 L600,242 L566,208 Z" fill="#0c0c10" />
        <path
          d="M600,174.5 L633.5,208 L600,241.5 L566.5,208 Z"
          fill="url(#arch-node)"
          stroke="rgb(255 255 255 / 0.28)"
        />
        <text x="600" y="205" textAnchor="middle" fill="#e4e4e7" fontSize="10" fontFamily={MONO}>
          Pub
          <tspan x="600" dy="12">
            Sub
          </tspan>
        </text>
      </g>

      {/* market data */}
      <Circle cx={1200} cy={364} r={30} title="Binance" kind="external" />
      <Box x={925} y={340} w={130} h={48} title="Price Poller" size={12.5} />
      <Queue x={940} y={412} w={100} h={26} />
      <Box x={925} y={462} w={130} h={48} title="Batch Uploader" size={12.5} />
      <Cylinder x={1005} y={550} w={130} h={48} title="TimescaleDB" />
      <g>
        <rect
          x="960.5"
          y="658.5"
          width="190"
          height="52"
          rx="14"
          fill="#0c0c10"
          stroke="rgb(255 255 255 / 0.16)"
        />
        {[0, 1, 2, 3].map((i) => (
          <rect
            key={i}
            x={976 + i * 42}
            y={670}
            width="32"
            height="28"
            rx="7"
            fill="rgb(255 255 255 / 0.03)"
            stroke="rgb(255 255 255 / 0.18)"
          />
        ))}
        {[0, 1, 2, 3].map((i) => {
          const hi = [8, 4, 10, 6][i] ?? 6;
          const up = i % 2 === 0;
          return (
            <g key={`c${i}`}>
              <line
                x1={992 + i * 42}
                x2={992 + i * 42}
                y1={684 - hi}
                y2={684 + hi}
                stroke={up ? '#34d399' : '#fb7185'}
                strokeOpacity="0.7"
              />
              <rect
                x={989 + i * 42}
                y={684 - hi / 2}
                width="6"
                height={hi}
                rx="1"
                fill={up ? '#34d399' : '#fb7185'}
                fillOpacity="0.75"
              />
            </g>
          );
        })}
        <Label x={1055} y={732} anchor="middle">
          candles
        </Label>
      </g>

      {/* backend + side effects */}
      <Box x={370} y={340} w={200} h={76} title="Backend" sub="REST API · auth" hot dot size={17} />
      <Queue x={620} y={376} w={130} />
      <Circle cx={815} cy={345} r={34} title="Email" sub="worker" kind="worker" />
      <Circle cx={815} cy={440} r={34} title="SMS" sub="worker" kind="worker" />
      <Queue x={190} y={430} w={120} warm />
      <g>
        <ellipse cx="82" cy="446" rx="58" ry="36" fill="#0c0c10" />
        <ellipse
          cx="82"
          cy="446"
          rx="57.5"
          ry="35.5"
          fill="rgb(251 191 36 / 0.12)"
          stroke="rgb(251 191 36 / 0.42)"
        />
        <text x="82" y="443" textAnchor="middle" fill="#fde68a" fontSize="11.5" fontWeight="500">
          Create
          <tspan x="82" dy="14">
            Transactions
          </tspan>
        </text>
      </g>

      {/* engine path */}
      <Queue x={300} y={486} w={120} />
      <Queue x={450} y={486} w={120} />
      <Box
        x={340}
        y={590}
        w={200}
        h={90}
        title="Engine"
        sub="userData · openOrders"
        sub2="in-memory"
        hot
        dot
        size={17}
      />
      <g>
        <path d="M700,628 L762,690 L700,752 L638,690 Z" fill="#0c0c10" />
        <path
          d="M700,628.7 L761.3,690 L700,751.3 L638.7,690 Z"
          fill={TONE.snapshot.fill}
          stroke={TONE.snapshot.stroke}
        />
        <text
          x="700"
          y="694"
          textAnchor="middle"
          fill={TONE.snapshot.text}
          fontSize="12.5"
          fontWeight="500"
        >
          Snapshots
        </text>
      </g>

      {/* persistence */}
      <Queue x={250} y={738} w={130} />
      <Box x={60} y={680} w={140} h={56} title="DB storage" sub="writer" size={13} />
      <Cylinder x={95} y={570} w={70} h={66} title="DB" />
    </svg>
  );
}

/* ------------------------------- legend ------------------------------ */

const LEGEND: Array<{ label: string; swatch: string }> = [
  { label: 'Service', swatch: 'border-white/40 bg-white/[0.08]' },
  { label: 'Queue', swatch: 'border-white/20 bg-white/[0.03] rounded-full' },
  { label: 'Datastore', swatch: 'border-emerald-400/50 bg-emerald-400/10' },
  { label: 'Worker', swatch: 'border-amber-400/45 bg-amber-400/10 rounded-full' },
  { label: 'Snapshot', swatch: 'border-rose-400/55 bg-rose-400/10 rotate-45 rounded-[2px]' },
];

export function TopologyLegend({ className }: { className?: string }): ReactElement {
  return (
    <ul
      className={cn(
        'text-muted-foreground flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[10px] tracking-wider uppercase',
        className,
      )}
    >
      {LEGEND.map((l) => (
        <li key={l.label} className="flex items-center gap-2">
          <span className={cn('inline-block size-2.5 rounded-[3px] border', l.swatch)} />
          {l.label}
        </li>
      ))}
    </ul>
  );
}

/* ------------------------- narrow-screen lanes ------------------------ */

const LANES: Array<{ title: string; steps: string[] }> = [
  { title: 'Live prices', steps: ['Binance', 'Price Poller', 'Pub/Sub', 'WS cluster', 'FrontEnd'] },
  {
    title: 'Candles',
    steps: ['Price Poller', 'Queue', 'Batch Uploader', 'TimescaleDB', 'Candles', 'Backend'],
  },
  {
    title: 'Orders',
    steps: ['FrontEnd', 'Backend', 'Queue · /trade /balance /open', 'Engine', 'Queue', 'Backend'],
  },
  {
    title: 'Persistence',
    steps: ['Engine', 'Queue · users, close orders', 'DB storage', 'DB', 'Backend · /close data'],
  },
  { title: 'Recovery', steps: ['Engine + queues', 'Snapshots'] },
  {
    title: 'Side effects',
    steps: ['Backend', 'Queue', 'Email · SMS workers / Create transactions'],
  },
];

function Lanes(): ReactElement {
  return (
    <ol className="flex flex-col gap-3 p-4 md:hidden" aria-label="System topology">
      {LANES.map((lane, i) => (
        <li key={lane.title} className="neu-inset rounded-2xl p-4">
          <p className="text-muted-foreground font-mono text-[10px] tracking-[0.14em] uppercase">
            {String(i + 1).padStart(2, '0')} · {lane.title}
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            {lane.steps.map((s, j) => (
              <span key={`${s}-${j}`} className="flex items-center gap-1.5">
                <span
                  className={cn(
                    'rounded-lg border px-2 py-1 text-[11.5px] leading-none',
                    s.startsWith('Queue')
                      ? 'border-hairline-strong text-muted-foreground rounded-full font-mono text-[10px]'
                      : s === 'Engine' || s === 'Backend' || s === 'FrontEnd'
                        ? 'border-white/30 bg-white/[0.06] text-white'
                        : 'border-hairline-strong bg-white/[0.02] text-white/85',
                  )}
                >
                  {s}
                </span>
                {j < lane.steps.length - 1 ? (
                  <ArrowRight className="size-3 text-white/30" aria-hidden="true" />
                ) : null}
              </span>
            ))}
          </div>
        </li>
      ))}
    </ol>
  );
}

/** Framed, animated system topology. SVG on md+, flow lanes on phones. */
export function ArchitectureDiagram({
  caption = 'system topology · v1',
  className,
}: {
  caption?: string;
  className?: string;
}): ReactElement {
  return (
    <div className={cn('surface ring-gradient relative overflow-hidden rounded-3xl', className)}>
      <div className="border-hairline flex items-center justify-between gap-4 border-b px-5 py-3">
        <div className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-full bg-white/15" />
          <span className="size-2.5 rounded-full bg-white/10" />
          <span className="size-2.5 rounded-full bg-white/5" />
        </div>
        <span className="text-muted-foreground truncate font-mono text-[11px] tracking-wider uppercase">
          {caption}
        </span>
        <span className="text-profit inline-flex items-center gap-1.5 font-mono text-[11px] tracking-wider uppercase">
          <span className="bg-profit animate-pulse-soft size-1.5 rounded-full" /> live
        </span>
      </div>
      <div className="hidden px-6 pt-8 pb-5 md:block lg:px-8">
        <TopologySvg />
        <TopologyLegend className="border-hairline mt-4 border-t pt-4" />
      </div>
      <Lanes />
    </div>
  );
}

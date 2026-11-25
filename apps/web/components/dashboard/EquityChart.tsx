'use client';

import type { ReactElement, PointerEvent as ReactPointerEvent } from 'react';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { BriefcaseBusiness } from 'lucide-react';
import { formatCompactCurrency, formatCurrency, formatSignedPercent } from './format';
import { monotoneAreaPath, monotonePath, mulberry32, niceTicks } from './smooth';
import type { CloseOrder } from './types';
import { DeltaPill, Panel, PanelHeader, Segmented } from './ui';

type Range = '7d' | '30d' | 'all';
type SeriesPoint = { t: number; v: number };

const DAY = 24 * 60 * 60 * 1000;
const MIN_HEIGHT = 300;
const M = { top: 20, right: 16, bottom: 40, left: 56 };

/** Seeded random-walk so the card never looks empty for new accounts. */
function seededSeries(endValue: number, now: number): SeriesPoint[] {
  const rand = mulberry32(20260425);
  const days = 90;
  const raw: number[] = [];
  let v = 1;
  for (let i = 0; i < days; i++) {
    const drift = 0.0022;
    const shock = (rand() - 0.47) * 0.028;
    v = Math.max(0.2, v * (1 + drift + shock));
    raw.push(v);
  }
  const last = raw[raw.length - 1] ?? 1;
  const scale = endValue / last;
  const end = Math.floor(now / DAY) * DAY;
  return raw.map((r, i) => ({ t: end - (days - 1 - i) * DAY, v: r * scale }));
}

function buildSeries(
  closed: CloseOrder[],
  balance: number | null,
  reservedMargin: number,
  equity: number | null,
  now: number,
): { points: SeriesPoint[]; sample: boolean } {
  const valid = closed
    .map((o) => ({
      ...o,
      closeMs: new Date(o.closeTime).getTime(),
      openMs: new Date(o.openTime).getTime(),
    }))
    .filter((o) => Number.isFinite(o.closeMs))
    .sort((a, b) => a.closeMs - b.closeMs);

  const current = equity ?? (balance !== null ? balance + reservedMargin : null);

  if (valid.length >= 2 && current !== null) {
    const totalRealized = valid.reduce((sum, o) => sum + o.pnl, 0);
    const startCapital = (balance ?? 0) + reservedMargin - totalRealized;
    const first = valid[0];
    if (!first) return { points: seededSeries(current, now), sample: true };
    const startT =
      Number.isFinite(first.openMs) && first.openMs < first.closeMs
        ? first.openMs
        : first.closeMs - 60 * 60 * 1000;
    const points: SeriesPoint[] = [{ t: startT, v: startCapital }];
    let running = startCapital;
    for (const o of valid) {
      running += o.pnl;
      points.push({ t: o.closeMs, v: running });
    }
    points.push({ t: Math.max(now, (points[points.length - 1]?.t ?? now) + 1), v: current });
    return { points, sample: false };
  }

  return { points: seededSeries(current ?? 10_000, now), sample: true };
}

export function EquityChart({
  closedOrders,
  balance,
  reservedMargin,
  equity,
}: {
  closedOrders: CloseOrder[];
  balance: number | null;
  reservedMargin: number;
  equity: number | null;
}): ReactElement {
  const gid = useId().replace(/:/g, '');
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const [width, setWidth] = useState(0);
  const [measuredHeight, setMeasuredHeight] = useState(MIN_HEIGHT);
  const [range, setRange] = useState<Range>('30d');
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  // Anchor "now" per minute so the seeded series stays stable between ticks.
  const [nowMinute, setNowMinute] = useState<number | null>(null);

  useEffect(() => {
    setNowMinute(Math.floor(Date.now() / 60_000) * 60_000);
    const id = setInterval(() => setNowMinute(Math.floor(Date.now() / 60_000) * 60_000), 60_000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      if (!entry) return;
      setWidth(Math.floor(entry.contentRect.width));
      setMeasuredHeight(Math.max(Math.floor(entry.contentRect.height), MIN_HEIGHT));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const { points: allPoints, sample } = useMemo(
    () =>
      nowMinute === null
        ? { points: [] as SeriesPoint[], sample: true }
        : buildSeries(closedOrders, balance, reservedMargin, equity, nowMinute),
    [balance, closedOrders, equity, nowMinute, reservedMargin],
  );

  const points = useMemo(() => {
    const lastPoint = allPoints[allPoints.length - 1];
    if (range === 'all' || !lastPoint) return allPoints;
    const last = lastPoint.t;
    const cutoff = last - (range === '7d' ? 7 : 30) * DAY;
    const filtered = allPoints.filter((p) => p.t >= cutoff);
    return filtered.length >= 2 ? filtered : allPoints;
  }, [allPoints, range]);

  const HEIGHT = measuredHeight;
  const plotW = Math.max(width - M.left - M.right, 10);
  const plotH = HEIGHT - M.top - M.bottom;

  const geometry = useMemo(() => {
    const firstPoint = points[0];
    const lastPoint = points[points.length - 1];
    if (points.length < 2 || !firstPoint || !lastPoint) return null;
    const values = points.map((p) => p.v);
    const min = Math.min(...values);
    const max = Math.max(...values);
    const pad = (max - min) * 0.18 || Math.abs(max) * 0.02 || 1;
    const ticks = niceTicks(min - pad, max + pad, 5);
    const yMin = ticks[0] ?? min;
    const yMax = ticks[ticks.length - 1] ?? max;
    const t0 = firstPoint.t;
    const t1 = lastPoint.t;
    const tSpan = t1 - t0 || 1;
    const x = (t: number) => M.left + ((t - t0) / tSpan) * plotW;
    const y = (v: number) => M.top + (1 - (v - yMin) / (yMax - yMin || 1)) * plotH;
    const xy = points.map((p) => ({ x: x(p.t), y: y(p.v) }));
    const xTickCount = width < 520 ? 4 : 6;
    const xTicks = Array.from(
      { length: xTickCount },
      (_, i) => t0 + (tSpan * i) / (xTickCount - 1),
    );
    return {
      xy,
      ticks,
      y,
      xTicks,
      x,
      line: monotonePath(xy),
      area: monotoneAreaPath(xy, M.top + plotH),
      spanDays: tSpan / DAY,
    };
  }, [plotH, plotW, points, width]);

  const activeIndex = hoverIndex ?? (points.length > 0 ? points.length - 1 : null);
  const active = activeIndex !== null ? points[activeIndex] : undefined;
  const activeXY = activeIndex !== null ? geometry?.xy[activeIndex] : undefined;
  const first = points[0];
  const last = points[points.length - 1];
  const changePct =
    first && last && first.v !== 0 ? ((last.v - first.v) / Math.abs(first.v)) * 100 : null;

  const fmtTick = (t: number) => {
    const d = new Date(t);
    return (geometry?.spanDays ?? 0) > 2
      ? d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
      : d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
  };
  const fmtTooltipDate = (t: number) =>
    new Date(t).toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      ...((geometry?.spanDays ?? 0) <= 2
        ? { hour: '2-digit', minute: '2-digit', hour12: false }
        : {}),
    });

  const onMove = (event: ReactPointerEvent<SVGSVGElement>) => {
    if (!geometry) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const px = event.clientX - rect.left;
    let best = 0;
    let bestDist = Infinity;
    geometry.xy.forEach((p, i) => {
      const dist = Math.abs(p.x - px);
      if (dist < bestDist) {
        bestDist = dist;
        best = i;
      }
    });
    setHoverIndex(best);
  };

  const tooltipLeft = activeXY ? activeXY.x : 0;
  const tooltipFlip = activeXY ? activeXY.x > width - 200 : false;

  return (
    <Panel id="portfolio" className="flex scroll-mt-24 flex-col p-5 sm:p-6">
      <style>{`
        @keyframes eq-reveal { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0 0 0 0); } }
        .eq-reveal { animation: eq-reveal 1.4s cubic-bezier(0.22, 1, 0.36, 1) both; }
      `}</style>
      <PanelHeader
        icon={<BriefcaseBusiness />}
        eyebrow="Portfolio"
        title="Equity curve"
        action={
          <>
            {sample ? (
              <span className="border-hairline-strong hidden rounded-full border px-2 py-0.5 text-[10px] tracking-wide text-zinc-500 uppercase sm:inline">
                Sample
              </span>
            ) : null}
            <Segmented<Range>
              ariaLabel="Equity range"
              size="xs"
              value={range}
              onChange={(r) => {
                setRange(r);
                setHoverIndex(null);
              }}
              options={[
                { value: '7d', label: '7D' },
                { value: '30d', label: '30D' },
                { value: 'all', label: 'All' },
              ]}
            />
          </>
        }
      />

      <div className="mt-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="tabular font-mono text-3xl font-medium tracking-tight text-zinc-50">
            {formatCurrency(last?.v ?? equity)}
          </p>
          <p className="text-muted-foreground mt-1 text-xs">
            {sample
              ? 'Illustrative curve — close trades to build your history'
              : 'Realized equity from closed trades + live floating P&L'}
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs text-zinc-500">
          <DeltaPill value={changePct}>{formatSignedPercent(changePct ?? 0)}</DeltaPill>
          over {range === 'all' ? 'all time' : range === '7d' ? 'last 7 days' : 'last 30 days'}
        </div>
      </div>

      <div ref={wrapRef} className="relative mt-4 min-h-[300px] w-full flex-1 select-none">
        {geometry && width > 0 ? (
          <>
            <svg
              width={width}
              height={HEIGHT}
              className="absolute inset-0 block touch-none overflow-visible"
              onPointerMove={onMove}
              onPointerDown={onMove}
              onPointerLeave={() => setHoverIndex(null)}
              role="img"
              aria-label="Equity curve chart"
            >
              <defs>
                <linearGradient id={`eq-fill-${gid}`} x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="#f4f4f5" stopOpacity="0.22" />
                  <stop offset="55%" stopColor="#f4f4f5" stopOpacity="0.06" />
                  <stop offset="100%" stopColor="#f4f4f5" stopOpacity="0" />
                </linearGradient>
                <linearGradient id={`eq-line-${gid}`} x1="0" x2="1" y1="0" y2="0">
                  <stop offset="0%" stopColor="#a1a1aa" stopOpacity="0.6" />
                  <stop offset="100%" stopColor="#fafafa" stopOpacity="1" />
                </linearGradient>
                <filter id={`eq-glow-${gid}`} x="-20%" y="-50%" width="140%" height="200%">
                  <feGaussianBlur stdDeviation="4" />
                </filter>
              </defs>

              {/* grid + y labels */}
              {geometry.ticks.map((tick) => (
                <g key={tick}>
                  <line
                    x1={M.left}
                    x2={width - M.right}
                    y1={geometry.y(tick)}
                    y2={geometry.y(tick)}
                    stroke="rgba(255,255,255,0.05)"
                    strokeDasharray="2 6"
                  />
                  <text
                    x={M.left - 12}
                    y={geometry.y(tick)}
                    textAnchor="end"
                    dominantBaseline="middle"
                    className="fill-zinc-500 font-mono text-[10px]"
                  >
                    {formatCompactCurrency(tick)}
                  </text>
                </g>
              ))}

              <g className="eq-reveal" key={`${range}-${points.length}`}>
                <path d={geometry.area} fill={`url(#eq-fill-${gid})`} />
                <path
                  d={geometry.line}
                  fill="none"
                  stroke="#fafafa"
                  strokeOpacity="0.35"
                  strokeWidth="6"
                  filter={`url(#eq-glow-${gid})`}
                />
                <path
                  d={geometry.line}
                  fill="none"
                  stroke={`url(#eq-line-${gid})`}
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </g>

              {/* x labels */}
              {geometry.xTicks.map((t, i) => (
                <text
                  key={t}
                  x={geometry.x(t)}
                  y={HEIGHT - 14}
                  textAnchor={
                    i === 0 ? 'start' : i === geometry.xTicks.length - 1 ? 'end' : 'middle'
                  }
                  className="fill-zinc-500 text-[11px]"
                >
                  {fmtTick(t)}
                </text>
              ))}

              {/* crosshair */}
              {activeXY ? (
                <g pointerEvents="none">
                  <line
                    x1={activeXY.x}
                    x2={activeXY.x}
                    y1={M.top - 6}
                    y2={M.top + plotH}
                    className="stroke-zinc-300/60"
                    strokeWidth="1"
                  />
                  <circle cx={activeXY.x} cy={activeXY.y} r="9" fill="#fafafa" fillOpacity="0.08" />
                  <circle
                    cx={activeXY.x}
                    cy={activeXY.y}
                    r="4.5"
                    fill="#fafafa"
                    stroke="#09090b"
                    strokeWidth="2"
                  />
                </g>
              ) : null}
            </svg>

            {/* tooltip card */}
            {active && activeXY ? (
              <div
                className="glass pointer-events-none absolute z-10 min-w-[168px] rounded-xl px-3 py-2.5 shadow-[0_12px_32px_-8px_rgba(0,0,0,0.8)] transition-[left,top] duration-150 ease-out"
                style={{
                  left: tooltipLeft,
                  top: Math.max(activeXY.y - 72, 0),
                  transform: tooltipFlip ? 'translateX(calc(-100% - 14px))' : 'translateX(14px)',
                }}
              >
                <p className="text-[11px] text-zinc-400">{fmtTooltipDate(active.t)}</p>
                <div className="mt-1.5 flex items-center justify-between gap-4">
                  <span className="flex items-center gap-1.5 text-xs text-zinc-300">
                    <span className="size-2 rounded-full bg-zinc-200" /> Equity
                  </span>
                  <span className="tabular font-mono text-sm font-medium text-zinc-50">
                    {formatCurrency(active.v)}
                  </span>
                </div>
              </div>
            ) : null}

            {/* x-axis pill */}
            {active && activeXY ? (
              <div
                className="pointer-events-none absolute z-10 -translate-x-1/2 rounded-full bg-zinc-50 px-3 py-1 text-[11px] font-medium whitespace-nowrap text-zinc-950 shadow-[0_0_0_4px_rgba(7,7,10,0.9),0_6px_16px_-4px_rgba(255,255,255,0.25)] transition-[left] duration-150 ease-out"
                style={{
                  left: Math.min(Math.max(activeXY.x, 36), width - 36),
                  top: HEIGHT - 30,
                }}
              >
                {fmtTick(active.t)}
              </div>
            ) : null}
          </>
        ) : (
          <div className="bg-grid mask-fade-b h-full rounded-xl" />
        )}
      </div>
    </Panel>
  );
}

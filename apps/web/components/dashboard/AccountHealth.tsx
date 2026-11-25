'use client';

import type { ReactElement } from 'react';
import { useMemo } from 'react';
import { Gauge, ShieldCheck } from 'lucide-react';
import { cx, formatCurrency, formatPercent, getMarketCode } from './format';
import type { OpenOrder } from './types';
import { IconWell, Panel, PanelHeader } from './ui';

const TICKS = 54;
const START_DEG = 135;
const SWEEP_DEG = 270;

/** Efferd-style radial bar gauge made of rounded ticks. */
function RadialGauge({
  fraction,
  value,
  label,
}: {
  fraction: number;
  value: string;
  label: string;
}): ReactElement {
  const filled = Math.round(Math.min(Math.max(fraction, 0), 1) * TICKS);
  const cx0 = 110;
  const cy0 = 110;
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[240px]">
      <svg viewBox="0 0 220 220" className="size-full" aria-hidden="true">
        {Array.from({ length: TICKS }, (_, i) => {
          const angle = ((START_DEG + (SWEEP_DEG * i) / (TICKS - 1)) * Math.PI) / 180;
          const r1 = 76;
          const r2 = 100;
          const on = i < filled;
          // brighter towards the head of the filled arc
          const intensity = on ? 0.28 + 0.68 * (filled <= 1 ? 1 : i / (filled - 1)) : 0;
          return (
            <line
              key={i}
              x1={cx0 + r1 * Math.cos(angle)}
              y1={cy0 + r1 * Math.sin(angle)}
              x2={cx0 + r2 * Math.cos(angle)}
              y2={cy0 + r2 * Math.sin(angle)}
              strokeWidth="4.5"
              strokeLinecap="round"
              style={{
                stroke: on ? `rgba(244,244,245,${intensity.toFixed(3)})` : 'rgba(255,255,255,0.07)',
                transition: 'stroke 0.5s ease',
                transitionDelay: `${i * 6}ms`,
              }}
            />
          );
        })}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <IconWell className="mb-2">
          <ShieldCheck />
        </IconWell>
        <p className="text-muted-foreground text-xs">{label}</p>
        <p className="tabular mt-0.5 font-mono text-xl font-medium text-zinc-50">{value}</p>
      </div>
    </div>
  );
}

export function AccountHealth({
  balance,
  equity,
  freeMargin,
  reservedMargin,
  marginLevel,
  openOrders,
}: {
  balance: number | null;
  equity: number | null;
  freeMargin: number | null;
  reservedMargin: number;
  marginLevel: number | null;
  openOrders: OpenOrder[];
}): ReactElement {
  const freeFraction =
    equity && equity > 0 && freeMargin !== null ? Math.min(Math.max(freeMargin / equity, 0), 1) : 0;

  const { longShare, exposure, totalNotional } = useMemo(() => {
    let long = 0;
    let short = 0;
    const bySymbol = new Map<string, number>();
    for (const order of openOrders) {
      const notional = Math.abs(order.volume * order.currentPrice);
      if (order.type === 'Buy') long += notional;
      else short += notional;
      const code = getMarketCode(order.symbol);
      bySymbol.set(code, (bySymbol.get(code) ?? 0) + notional);
    }
    const total = long + short;
    return {
      longShare: total > 0 ? long / total : null,
      totalNotional: total,
      exposure: [...bySymbol.entries()]
        .sort((a, b) => b[1] - a[1])
        .map(([code, value]) => ({ code, share: total > 0 ? value / total : 0 })),
    };
  }, [openOrders]);

  const stripes = 64;
  const longStripes = longShare === null ? 0 : Math.round(longShare * stripes);
  const segmentTones = ['bg-zinc-300', 'bg-zinc-500', 'bg-zinc-700', 'bg-zinc-800'];

  return (
    <Panel id="account" className="flex scroll-mt-24 flex-col p-5 sm:p-6">
      <PanelHeader icon={<Gauge />} eyebrow="Wallet" title="Account health" />

      <div className="mt-4">
        <RadialGauge
          fraction={freeFraction}
          label="Margin level"
          value={marginLevel === null ? '∞' : formatPercent(marginLevel, 0)}
        />
        <div className="mt-1 flex items-center justify-center gap-4 text-[11px] text-zinc-500">
          <span className="flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-zinc-200" />
            Free {formatPercent(freeFraction * 100, 0)}
          </span>
          <span className="flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-zinc-700" />
            Used {formatCurrency(reservedMargin)}
          </span>
        </div>
      </div>

      <div className="divider-glow my-5" />

      {/* Long / short stripes */}
      <div>
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-muted-foreground text-xs">Open exposure</p>
            <p className="tabular font-mono text-lg font-medium text-zinc-50">
              {formatCurrency(totalNotional)}
            </p>
          </div>
          <span className="tabular font-mono text-xs text-zinc-400">
            {longShare === null ? 'Flat' : `${formatPercent(longShare * 100, 0)} long`}
          </span>
        </div>
        <div className="mt-3 flex h-8 items-stretch gap-[2px]" aria-hidden="true">
          {Array.from({ length: stripes }, (_, i) => (
            <span
              key={i}
              className={cx(
                'flex-1 rounded-[1px] transition-colors duration-500',
                i < longStripes
                  ? 'bg-emerald-300/80'
                  : longShare === null
                    ? 'bg-white/[0.06]'
                    : 'bg-rose-400/50',
              )}
            />
          ))}
        </div>
        <div className="mt-2 flex items-center gap-4 text-[11px] text-zinc-500">
          <span className="flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-emerald-300/80" /> Long
          </span>
          <span className="flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-rose-400/60" /> Short
          </span>
        </div>
      </div>

      {/* Allocation segmented bar */}
      <div className="mt-5">
        <p className="text-muted-foreground mb-2 text-xs">Allocation by market</p>
        {exposure.length === 0 ? (
          <div className="neu-inset flex h-3 rounded-full" />
        ) : (
          <>
            <div className="flex gap-1">
              {exposure.map((item) => (
                <span
                  key={item.code}
                  className="tabular min-w-0 truncate font-mono text-[10px] text-zinc-500"
                  style={{ flex: `${Math.max(item.share, 0.06)} 1 0%` }}
                >
                  {formatPercent(item.share * 100, 0)}
                </span>
              ))}
            </div>
            <div className="mt-1.5 flex gap-1">
              {exposure.map((item, i) => (
                <span
                  key={item.code}
                  className={cx(
                    'h-3 rounded-full shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]',
                    segmentTones[i % segmentTones.length],
                  )}
                  style={{ flex: `${Math.max(item.share, 0.06)} 1 0%` }}
                />
              ))}
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-zinc-500">
              {exposure.map((item, i) => (
                <span key={item.code} className="flex items-center gap-1.5">
                  <span
                    className={cx('size-2 rounded-full', segmentTones[i % segmentTones.length])}
                  />
                  {item.code}
                </span>
              ))}
            </div>
          </>
        )}
      </div>

      <div className="divider-glow my-5" />

      {/* Detail list */}
      <dl className="space-y-2.5 text-sm">
        {[
          { k: 'Balance', v: formatCurrency(balance) },
          { k: 'Equity', v: formatCurrency(equity) },
          {
            k: 'Free margin',
            v: formatCurrency(freeMargin),
            tone: (freeMargin ?? 0) < 0 ? 'text-loss' : undefined,
          },
          { k: 'Reserved margin', v: formatCurrency(reservedMargin) },
        ].map((row) => (
          <div key={row.k} className="flex items-center justify-between gap-3">
            <dt className="text-muted-foreground">{row.k}</dt>
            <dd className={cx('tabular font-mono text-zinc-100', row.tone)}>{row.v}</dd>
          </div>
        ))}
        <div className="flex items-center justify-between gap-3">
          <dt className="text-muted-foreground">Status</dt>
          <dd>
            <span
              className={cx(
                'rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset',
                marginLevel !== null && marginLevel < 100
                  ? 'bg-rose-500/10 text-rose-300 ring-rose-400/20'
                  : 'bg-white/[0.06] text-zinc-200 ring-white/10',
              )}
            >
              {marginLevel !== null && marginLevel < 100 ? 'Margin call risk' : 'Healthy'}
            </span>
          </dd>
        </div>
      </dl>
    </Panel>
  );
}

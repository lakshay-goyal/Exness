'use client';

import type { ReactElement, ReactNode } from 'react';
import { Activity, Gauge, Layers, Wallet } from 'lucide-react';
import {
  cx,
  formatCurrency,
  formatPercent,
  formatSignedCurrency,
  formatSignedPercent,
} from './format';
import { DeltaPill, IconWell, Panel } from './ui';

type KpiProps = {
  balance: number | null;
  equity: number | null;
  floatingPnl: number;
  reservedMargin: number;
  freeMargin: number | null;
  marginLevel: number | null;
  realizedPnl: number;
  openCount: number;
};

function Kpi({
  label,
  icon,
  value,
  valueClassName,
  delta,
  deltaLabel,
  footer,
}: {
  label: string;
  icon: ReactNode;
  value: string;
  valueClassName?: string;
  delta: { value: number | null; text: string };
  deltaLabel: ReactNode;
  footer?: ReactNode;
}): ReactElement {
  return (
    <Panel as="article" className="surface-hover flex flex-col gap-4 p-5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <IconWell size="sm">{icon}</IconWell>
          <span className="text-muted-foreground text-xs font-medium">{label}</span>
        </div>
        <DeltaPill value={delta.value}>{delta.text}</DeltaPill>
      </div>
      <div>
        <p
          className={cx(
            'tabular font-mono text-[26px] leading-none font-medium tracking-tight text-zinc-50',
            valueClassName,
          )}
        >
          {value}
        </p>
        <p className="text-muted-foreground mt-2 truncate text-xs">{deltaLabel}</p>
      </div>
      {footer}
    </Panel>
  );
}

export function KpiCards({
  balance,
  equity,
  floatingPnl,
  reservedMargin,
  freeMargin,
  marginLevel,
  realizedPnl,
  openCount,
}: KpiProps): ReactElement {
  const realizedBase = balance !== null ? balance - realizedPnl : null;
  const realizedPct =
    realizedBase && realizedBase > 0 && realizedPnl !== 0 ? (realizedPnl / realizedBase) * 100 : 0;
  const equityBase = balance !== null ? balance + reservedMargin : null;
  const equityPct = equityBase && equityBase > 0 ? (floatingPnl / equityBase) * 100 : null;
  const roe = reservedMargin > 0 ? (floatingPnl / reservedMargin) * 100 : null;
  const usage = equity && equity > 0 ? Math.min(Math.max(reservedMargin / equity, 0), 1) : 0;

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <Kpi
        label="Balance"
        icon={<Wallet />}
        value={formatCurrency(balance)}
        delta={{ value: realizedPct, text: formatSignedPercent(realizedPct) }}
        deltaLabel={
          <>
            <span className={cx('font-mono', realizedPnl >= 0 ? 'text-profit' : 'text-loss')}>
              {formatSignedCurrency(realizedPnl)}
            </span>{' '}
            realized all-time
          </>
        }
      />
      <Kpi
        label="Equity"
        icon={<Layers />}
        value={formatCurrency(equity)}
        delta={{ value: equityPct, text: formatSignedPercent(equityPct ?? 0) }}
        deltaLabel="Balance + margin + floating P&L"
      />
      <Kpi
        label="Unrealized P&L"
        icon={<Activity />}
        value={formatSignedCurrency(floatingPnl)}
        valueClassName={floatingPnl > 0 ? 'text-profit' : floatingPnl < 0 ? 'text-loss' : undefined}
        delta={{ value: roe, text: roe === null ? 'ROE --' : `ROE ${formatSignedPercent(roe)}` }}
        deltaLabel={`${openCount} open position${openCount === 1 ? '' : 's'}`}
      />
      <Kpi
        label="Margin used"
        icon={<Gauge />}
        value={formatCurrency(reservedMargin)}
        delta={{
          value: marginLevel === null ? null : marginLevel >= 100 ? 1 : -1,
          text: marginLevel === null ? 'Level ∞' : `Level ${formatPercent(marginLevel, 0)}`,
        }}
        deltaLabel={
          <>
            Free margin{' '}
            <span className="font-mono text-zinc-300">{formatCurrency(freeMargin)}</span>
          </>
        }
        footer={
          <div className="neu-inset h-1.5 overflow-hidden rounded-full" aria-hidden="true">
            <div
              className="h-full rounded-full bg-gradient-to-r from-zinc-400 to-zinc-100 transition-[width] duration-500"
              style={{ width: `${Math.max(usage * 100, usage > 0 ? 3 : 0)}%` }}
            />
          </div>
        }
      />
    </div>
  );
}

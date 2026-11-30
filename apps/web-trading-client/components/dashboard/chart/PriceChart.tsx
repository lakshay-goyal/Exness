'use client';

import type {
  ChartMode,
  PriceChartProps,
} from '@repo/shared-contracts/web-trading-client/components/dashboard/chart/PriceChart';
import { Activity, ChartCandlestick, ChartSpline } from 'lucide-react';
import type { ReactElement } from 'react';

import {
  cx,
  formatMarketPrice,
  formatSignedCurrency,
  formatSignedPercent,
  getMarketCode,
} from '../shared/format';
import { ChartSkeleton } from '../shared/LoadingSkeletons';
import { CoinGlyph, DeltaPill, LiveDot, Panel, Segmented } from '../shared/ui';
import { TOOLTIP_WIDTH } from './chart-options';
import { ChartTooltip, formatCandleTime } from './ChartTooltip';
import { usePriceChart } from './use-price-chart';

export function PriceChart({
  asset,
  timeframe,
  sessionChangePct,
  positions,
  draftTakeProfit,
  draftStopLoss,
}: PriceChartProps): ReactElement {
  const {
    selectedAsset,
    livePrice,
    liveBid,
    liveAsk,
    chartRef,
    mode,
    setMode,
    isLoading,
    error,
    hover,
    lastCandle,
    rangeOpen,
    marketPositions,
  } = usePriceChart({
    asset,
    timeframe,
    positions,
    draftTakeProfit,
    draftStopLoss,
    sessionChangePct,
  });

  const readout = hover?.candle ?? lastCandle;
  const readoutUp = readout ? readout.close >= readout.open : true;
  const spread = asset ? Math.max(asset.ask - asset.bid, 0) : null;
  const rangeChange =
    rangeOpen && livePrice !== undefined ? ((livePrice - rangeOpen) / rangeOpen) * 100 : null;
  const positionsPnl = marketPositions.reduce((sum, p) => sum + p.pnl, 0);

  return (
    <Panel id="markets" className="flex h-full min-h-[560px] scroll-mt-24 flex-col overflow-hidden">
      {/* Header */}
      <div className="flex flex-col gap-4 p-5 pb-3 sm:p-6 sm:pb-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <CoinGlyph symbol={selectedAsset ?? 'BTCUSDT'} size="lg" glow />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <p className="truncate text-sm font-medium text-zinc-100">
                  {asset?.name || 'Select a market'}
                </p>
                <span className="border-hairline-strong rounded-md border px-1.5 py-px font-mono text-[10px] text-zinc-400">
                  {asset ? `${getMarketCode(asset.symbol)}/USDC · PERP` : '--'}
                </span>
              </div>
              <div className="mt-1 flex items-center gap-2 text-xs text-zinc-500">
                <LiveDot /> Live · {timeframe.toUpperCase()} candles
                {marketPositions.length > 0 ? (
                  <span className="text-zinc-400">
                    · {marketPositions.length} open ·{' '}
                    <span className={positionsPnl >= 0 ? 'text-profit' : 'text-loss'}>
                      {formatSignedCurrency(positionsPnl)}
                    </span>
                  </span>
                ) : null}
              </div>
            </div>
          </div>
          <Segmented<ChartMode>
            ariaLabel="Chart type"
            size="xs"
            value={mode}
            onChange={setMode}
            options={[
              {
                value: 'curve',
                label: (
                  <>
                    <ChartSpline className="size-3.5" /> Curve
                  </>
                ),
              },
              {
                value: 'candles',
                label: (
                  <>
                    <ChartCandlestick className="size-3.5" /> Candles
                  </>
                ),
              },
            ]}
          />
        </div>

        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="flex flex-wrap items-baseline gap-3">
            <span className="tabular font-mono text-3xl font-medium tracking-tight text-zinc-50 sm:text-4xl">
              {formatMarketPrice(livePrice)}
            </span>
            <DeltaPill value={sessionChangePct}>
              {formatSignedPercent(sessionChangePct ?? 0)}
              <span className="font-sans text-[10px] opacity-70">session</span>
            </DeltaPill>
            {rangeChange !== null ? (
              <DeltaPill value={rangeChange} size="xs">
                {formatSignedPercent(rangeChange)}
                <span className="font-sans text-[10px] opacity-70">
                  {timeframe.toUpperCase()} range
                </span>
              </DeltaPill>
            ) : null}
          </div>
          <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px]">
            <span className="neu-inset tabular rounded-lg px-2 py-1 text-zinc-400">
              Bid <span className="text-profit">{formatMarketPrice(liveBid)}</span>
            </span>
            <span className="neu-inset tabular rounded-lg px-2 py-1 text-zinc-400">
              Ask <span className="text-loss">{formatMarketPrice(liveAsk)}</span>
            </span>
            <span className="neu-inset tabular rounded-lg px-2 py-1 text-zinc-400">
              Spread <span className="text-zinc-200">{formatMarketPrice(spread)}</span>
            </span>
          </div>
        </div>

        {/* OHLC readout */}
        <div className="border-hairline flex flex-wrap items-center gap-x-4 gap-y-1 border-t pt-3 font-mono text-[11px]">
          {(['open', 'high', 'low', 'close'] as const).map((key) => (
            <span key={key} className="tabular text-zinc-500">
              {key.charAt(0).toUpperCase()}{' '}
              <span
                className={cx(
                  readout ? (readoutUp ? 'text-profit' : 'text-loss') : 'text-zinc-600',
                )}
              >
                {readout ? formatMarketPrice(readout[key]) : '--'}
              </span>
            </span>
          ))}
          {readout ? (
            <span className="tabular ml-auto text-zinc-500">{formatCandleTime(readout.time)}</span>
          ) : null}
        </div>
      </div>

      {/* Chart */}
      <div className="relative min-h-[360px] flex-1 px-2 pb-2">
        {isLoading && !error && (
          <div className="bg-background absolute inset-0 z-10">
            <ChartSkeleton />
          </div>
        )}

        {error && (
          <div className="absolute inset-0 z-20 flex items-center justify-center bg-[rgb(7_7_10/0.8)] p-4">
            <div className="max-w-xs text-center">
              <div className="neu-sm mx-auto mb-3 flex size-11 items-center justify-center rounded-2xl text-rose-300">
                <Activity className="size-5" />
              </div>
              <p className="text-sm font-medium text-zinc-100">{error}</p>
              <p className="mt-1 text-xs text-zinc-500">
                Check the candle service or pick another interval.
              </p>
            </div>
          </div>
        )}

        <div ref={chartRef} className="absolute inset-0 mx-2 mb-2" />

        {/* Floating candle tooltip that follows the crosshair */}
        {hover ? (
          <ChartTooltip
            hover={hover}
            rangeOpen={rangeOpen}
            left={
              hover.x + 24 + TOOLTIP_WIDTH > hover.width
                ? hover.x - TOOLTIP_WIDTH - 8
                : hover.x + 24
            }
          />
        ) : null}
      </div>
    </Panel>
  );
}

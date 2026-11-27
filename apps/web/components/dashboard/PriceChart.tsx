'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactElement } from 'react';
import axios from 'axios';
import { createChart, ColorType, CrosshairMode, LineStyle, LineType } from 'lightweight-charts';
import type {
  CandlestickData,
  IPriceLine,
  ISeriesApi,
  SeriesMarker,
  Time,
  UTCTimestamp,
} from 'lightweight-charts';
import type { Candle } from '@repo/types';
import { Activity, ChartCandlestick, ChartSpline } from 'lucide-react';
import { backendRequestHeaders, getBackendUrl } from '@/lib/backend-api';
import {
  cx,
  formatMarketPrice,
  formatSignedCurrency,
  formatSignedPercent,
  getLiveAssetCandidates,
  getMarketCode,
  isCanceledRequest,
} from './format';
import { intervalSeconds, type CryptoAsset, type OpenOrder, type Timeframe } from './types';
import { CoinGlyph, DeltaPill, LiveDot, Panel, Segmented } from './ui';

type CandleResponse = {
  data?:
    | Candle[]
    | {
        data?: Candle[];
      };
};

type ChartMode = 'curve' | 'candles';

type SeriesHandle =
  | { kind: 'candles'; api: ISeriesApi<'Candlestick'> }
  | { kind: 'curve'; api: ISeriesApi<'Baseline'> };

type HoverState = {
  candle: CandlestickData;
  x: number;
  y: number;
  width: number;
};

const toChartCandle = (candle: Candle): CandlestickData => ({
  open: Number(candle.open),
  high: Number(candle.high),
  low: Number(candle.low),
  close: Number(candle.close),
  time: Math.floor(new Date(candle.time).getTime() / 1000) as UTCTimestamp,
});

/** Same request + parsing as before the redesign. Throws on failure. */
async function requestCandles(assetName: string, interval: string): Promise<CandlestickData[]> {
  const response = await axios.get<CandleResponse>(
    `${getBackendUrl()}/api/v1/candles?symbol=${assetName}&interval=${interval}`,
    {
      headers: backendRequestHeaders,
      timeout: 10000,
    },
  );

  if (!Array.isArray(response.data.data)) {
    const nested = response.data.data;
    if (!Array.isArray(nested?.data)) {
      throw new Error('Candle response did not include a data array');
    }
    return nested.data.map(toChartCandle);
  }

  return response.data.data.map(toChartCandle);
}

const CHART_COLORS = {
  text: '#71717a',
  grid: 'rgba(255, 255, 255, 0.035)',
  crosshair: 'rgba(244, 244, 245, 0.28)',
  label: '#27272a',
  up: '#34d399',
  down: '#f43f5e',
  accent: '#a78bfa',
};

const TOOLTIP_WIDTH = 196;

const formatCandleTime = (time: Time) =>
  new Date((time as number) * 1000).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

/** Highest-high / lowest-low markers across the loaded candle range. */
function extremeMarkers(candles: Iterable<CandlestickData>): SeriesMarker<Time>[] {
  let hi: CandlestickData | null = null;
  let lo: CandlestickData | null = null;
  for (const candle of candles) {
    if (!hi || candle.high > hi.high) hi = candle;
    if (!lo || candle.low < lo.low) lo = candle;
  }
  if (!hi || !lo) return [];
  const markers: SeriesMarker<Time>[] = [
    {
      time: hi.time,
      position: 'aboveBar',
      shape: 'arrowDown',
      color: 'rgba(244, 244, 245, 0.55)',
      text: `H ${formatMarketPrice(hi.high)}`,
      size: 0.6,
    },
    {
      time: lo.time,
      position: 'belowBar',
      shape: 'arrowUp',
      color: 'rgba(244, 244, 245, 0.55)',
      text: `L ${formatMarketPrice(lo.low)}`,
      size: 0.6,
    },
  ];
  return markers.sort((a, b) => (a.time as number) - (b.time as number));
}

type PriceChartProps = {
  asset: CryptoAsset | null;
  timeframe: Timeframe;
  sessionChangePct: number | null;
  /** All open positions; the chart draws the ones on the charted market. */
  positions: OpenOrder[];
  /** Take-profit / stop-loss being typed in the order ticket, previewed on the chart. */
  draftTakeProfit?: number;
  draftStopLoss?: number;
};

export function PriceChart({
  asset,
  timeframe,
  sessionChangePct,
  positions,
  draftTakeProfit,
  draftStopLoss,
}: PriceChartProps): ReactElement {
  // Null until the first quote arrives; the chart waits instead of loading a
  // placeholder market and then reloading (which made the chart flash).
  const selectedAsset = asset?.symbol ?? null;
  const livePrice = asset?.price;
  const liveBid = asset?.bid;
  const liveAsk = asset?.ask;
  const liveUpdatedAt = asset?.lastUpdated;

  const chartRef = useRef<HTMLDivElement | null>(null);
  const seriesRef = useRef<SeriesHandle | null>(null);
  const lastCandleRef = useRef<CandlestickData | null>(null);
  const candleMapRef = useRef<Map<number, CandlestickData>>(new Map());
  const extremesRef = useRef<{ high: number; low: number } | null>(null);
  const currentPriceLineRef = useRef<IPriceLine | null>(null);
  const bidPriceLineRef = useRef<IPriceLine | null>(null);
  const askPriceLineRef = useRef<IPriceLine | null>(null);
  const overlayLinesRef = useRef<IPriceLine[]>([]);
  const livePriceRef = useRef<number | undefined>(livePrice);
  const liveBidRef = useRef<number | undefined>(liveBid);
  const liveAskRef = useRef<number | undefined>(liveAsk);
  const liveUpdatedAtRef = useRef<number | undefined>(liveUpdatedAt);
  const [mode, setMode] = useState<ChartMode>('curve');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [hover, setHover] = useState<HoverState | null>(null);
  const [lastCandle, setLastCandle] = useState<CandlestickData | null>(null);
  const [rangeOpen, setRangeOpen] = useState<number | null>(null);
  // Bumped whenever a new series is created so overlay lines get redrawn on it.
  const [seriesVersion, setSeriesVersion] = useState(0);

  const marketPositions = useMemo(
    () =>
      selectedAsset
        ? positions.filter((position) =>
            getLiveAssetCandidates(position.symbol).includes(selectedAsset),
          )
        : [],
    [positions, selectedAsset],
  );

  // Positions are re-created on every price tick (live P&L), so key the overlay
  // effect on the fields that actually move the lines.
  const overlayKey = useMemo(
    () =>
      JSON.stringify([
        marketPositions.map((p) => [p.id, p.type, p.volume, p.openPrice, p.takeProfit, p.stopLoss]),
        draftTakeProfit ?? null,
        draftStopLoss ?? null,
      ]),
    [draftStopLoss, draftTakeProfit, marketPositions],
  );
  const marketPositionsRef = useRef(marketPositions);
  useEffect(() => {
    marketPositionsRef.current = marketPositions;
  }, [marketPositions]);

  useEffect(() => {
    livePriceRef.current = livePrice;
    liveBidRef.current = liveBid;
    liveAskRef.current = liveAsk;
    liveUpdatedAtRef.current = liveUpdatedAt;
  }, [liveAsk, liveBid, livePrice, liveUpdatedAt]);

  const applyLiveTickToChart = useCallback(
    (price?: number, updatedAt?: number, bid?: number, ask?: number) => {
      const handle = seriesRef.current;
      if (!handle || price === undefined || Number.isNaN(price)) return;
      const series = handle.api;

      const updatePriceLine = (
        lineRef: React.MutableRefObject<IPriceLine | null>,
        linePrice: number | undefined,
        title: string,
        color: string,
        lineStyle: LineStyle = LineStyle.Dashed,
      ) => {
        if (linePrice === undefined || Number.isNaN(linePrice)) return;

        const priceLineOptions = {
          price: linePrice,
          color,
          lineWidth: 1 as const,
          lineStyle,
          axisLabelVisible: true,
          title: `${title} ${formatMarketPrice(linePrice)}`,
        };

        if (lineRef.current) {
          lineRef.current.applyOptions(priceLineOptions);
          return;
        }

        lineRef.current = series.createPriceLine(priceLineOptions);
      };

      updatePriceLine(currentPriceLineRef, price, 'Price', 'rgba(228, 228, 231, 0.75)');
      updatePriceLine(bidPriceLineRef, bid, 'Bid', 'rgba(52, 211, 153, 0.7)', LineStyle.Dotted);
      updatePriceLine(askPriceLineRef, ask, 'Ask', 'rgba(244, 63, 94, 0.7)', LineStyle.Dotted);

      const interval = intervalSeconds[timeframe] ?? 60;
      const liveTime = (Math.floor((updatedAt ?? Date.now()) / 1000 / interval) *
        interval) as UTCTimestamp;
      const previous = lastCandleRef.current;

      // lightweight-charts throws on bars older than the last one. A tick whose
      // bucket is behind the latest candle (local clock behind the server)
      // folds into that candle instead.
      const nextCandle: CandlestickData = previous
        ? liveTime > (previous.time as UTCTimestamp)
          ? {
              time: liveTime,
              open: previous.close,
              high: Math.max(previous.close, price),
              low: Math.min(previous.close, price),
              close: price,
            }
          : {
              ...previous,
              high: Math.max(previous.high, price),
              low: Math.min(previous.low, price),
              close: price,
            }
        : {
            time: liveTime,
            open: price,
            high: price,
            low: price,
            close: price,
          };

      if (
        previous?.time === nextCandle.time &&
        previous.close === nextCandle.close &&
        previous.high === nextCandle.high &&
        previous.low === nextCandle.low
      ) {
        return; // nothing moved: skip the redraw and the React state update
      }

      try {
        if (handle.kind === 'candles') {
          handle.api.update(nextCandle);
        } else {
          handle.api.update({ time: nextCandle.time, value: nextCandle.close });
        }
      } catch (updateError) {
        console.warn('Skipped out-of-order chart tick:', updateError);
        return;
      }
      lastCandleRef.current = nextCandle;
      candleMapRef.current.set(nextCandle.time as number, nextCandle);
      setLastCandle(nextCandle);

      // Only re-place the H/L markers when the live tick sets a new extreme.
      const extremes = extremesRef.current;
      if (extremes && (nextCandle.high > extremes.high || nextCandle.low < extremes.low)) {
        extremesRef.current = {
          high: Math.max(extremes.high, nextCandle.high),
          low: Math.min(extremes.low, nextCandle.low),
        };
        series.setMarkers(extremeMarkers(candleMapRef.current.values()));
      }
    },
    [timeframe],
  );

  useEffect(() => {
    if (!chartRef.current || !selectedAsset) return;

    const host = chartRef.current;
    const hostRect = host.getBoundingClientRect();
    const monoFont =
      getComputedStyle(host).getPropertyValue('--font-mono-face').trim() ||
      'ui-monospace, SFMono-Regular, Menlo, monospace';

    const chart = createChart(host, {
      layout: {
        textColor: CHART_COLORS.text,
        background: { type: ColorType.Solid, color: 'transparent' },
        fontFamily: monoFont,
        fontSize: 11,
      },
      width: Math.max(Math.floor(hostRect.width), 320),
      height: Math.max(Math.floor(hostRect.height), 260),
      grid: {
        vertLines: { color: mode === 'curve' ? 'transparent' : CHART_COLORS.grid },
        horzLines: { color: CHART_COLORS.grid },
      },
      timeScale: {
        timeVisible: true,
        secondsVisible: false,
        borderVisible: false,
        rightOffset: 6,
      },
      rightPriceScale: {
        borderVisible: false,
        scaleMargins: { top: 0.16, bottom: 0.1 },
      },
      crosshair: {
        mode: CrosshairMode.Magnet,
        vertLine: {
          color: CHART_COLORS.crosshair,
          width: 1,
          style: LineStyle.Solid,
          labelBackgroundColor: CHART_COLORS.label,
        },
        horzLine: {
          color: 'rgba(244, 244, 245, 0.16)',
          width: 1,
          style: LineStyle.Dashed,
          labelBackgroundColor: CHART_COLORS.label,
        },
      },
    });

    const handle: SeriesHandle =
      mode === 'candles'
        ? {
            kind: 'candles',
            api: chart.addCandlestickSeries({
              upColor: CHART_COLORS.up,
              downColor: CHART_COLORS.down,
              borderVisible: false,
              wickUpColor: CHART_COLORS.up,
              wickDownColor: CHART_COLORS.down,
              priceLineVisible: false,
            }),
          }
        : {
            kind: 'curve',
            // Baseline series: the curve turns green above the range open and red below it.
            api: chart.addBaselineSeries({
              lineType: LineType.Curved,
              lineWidth: 2,
              topLineColor: CHART_COLORS.up,
              topFillColor1: 'rgba(52, 211, 153, 0.26)',
              topFillColor2: 'rgba(52, 211, 153, 0.02)',
              bottomLineColor: CHART_COLORS.down,
              bottomFillColor1: 'rgba(244, 63, 94, 0.02)',
              bottomFillColor2: 'rgba(244, 63, 94, 0.26)',
              priceLineVisible: false,
              crosshairMarkerRadius: 5,
              crosshairMarkerBorderColor: '#09090b',
              crosshairMarkerBorderWidth: 2,
              crosshairMarkerBackgroundColor: '#fafafa',
            }),
          };

    seriesRef.current = handle;
    lastCandleRef.current = null;
    candleMapRef.current = new Map();
    extremesRef.current = null;
    currentPriceLineRef.current = null;
    bidPriceLineRef.current = null;
    askPriceLineRef.current = null;
    overlayLinesRef.current = [];
    setHover(null);
    setLastCandle(null);
    setRangeOpen(null);
    setSeriesVersion((v) => v + 1);
    let isDisposed = false;

    chart.subscribeCrosshairMove((param) => {
      if (!param.time || !param.point) {
        setHover(null);
        return;
      }
      const candle = candleMapRef.current.get(param.time as number);
      setHover(
        candle ? { candle, x: param.point.x, y: param.point.y, width: host.clientWidth } : null,
      );
    });

    const loadData = async () => {
      setIsLoading(true);
      setError(null);
      let candles: CandlestickData[] | null = null;
      try {
        candles = await requestCandles(selectedAsset, timeframe);
      } catch (chartError) {
        if (!isCanceledRequest(chartError)) {
          console.warn('Chart data is unavailable:', chartError);
        }
        if (!isDisposed) setError('Chart data is unavailable');
      } finally {
        if (!isDisposed) setIsLoading(false);
      }
      if (isDisposed || !candles) return;

      const first = candles[0];
      if (handle.kind === 'candles') {
        handle.api.setData(candles);
      } else {
        handle.api.setData(candles.map((c) => ({ time: c.time, value: c.close })));
        if (first) {
          handle.api.applyOptions({ baseValue: { type: 'price', price: first.open } });
          handle.api.createPriceLine({
            price: first.open,
            color: 'rgba(244, 244, 245, 0.22)',
            lineWidth: 1,
            lineStyle: LineStyle.SparseDotted,
            axisLabelVisible: false,
            title: 'Range open',
          });
        }
      }
      setRangeOpen(first?.open ?? null);
      candleMapRef.current = new Map(candles.map((c) => [c.time as number, c]));
      extremesRef.current = candles.length
        ? {
            high: Math.max(...candles.map((c) => c.high)),
            low: Math.min(...candles.map((c) => c.low)),
          }
        : null;
      handle.api.setMarkers(extremeMarkers(candles));
      lastCandleRef.current = candles.at(-1) ?? null;
      setLastCandle(lastCandleRef.current);
      applyLiveTickToChart(
        livePriceRef.current,
        liveUpdatedAtRef.current,
        liveBidRef.current,
        liveAskRef.current,
      );
      chart.timeScale().fitContent();
    };

    const resizeChart = () => {
      const rect = host.getBoundingClientRect();
      chart.applyOptions({
        width: Math.max(Math.floor(rect.width), 280),
        height: Math.max(Math.floor(rect.height), 220),
      });
    };

    loadData().catch(() => undefined);
    resizeChart();

    const observer = new ResizeObserver(resizeChart);
    observer.observe(host);

    return () => {
      isDisposed = true;
      observer.disconnect();
      seriesRef.current = null;
      lastCandleRef.current = null;
      currentPriceLineRef.current = null;
      bidPriceLineRef.current = null;
      askPriceLineRef.current = null;
      overlayLinesRef.current = [];
      chart.remove();
    };
  }, [applyLiveTickToChart, selectedAsset, timeframe, mode]);

  useEffect(() => {
    applyLiveTickToChart(livePrice, liveUpdatedAt, liveBid, liveAsk);
  }, [applyLiveTickToChart, liveAsk, liveBid, livePrice, liveUpdatedAt]);

  // Entry / TP / SL lines for the user's open positions, plus the ticket's draft TP / SL.
  useEffect(() => {
    const handle = seriesRef.current;
    if (!handle) return;
    const series = handle.api;
    for (const line of overlayLinesRef.current) series.removePriceLine(line);
    const lines: IPriceLine[] = [];

    for (const position of marketPositionsRef.current) {
      const long = position.type === 'Buy';
      lines.push(
        series.createPriceLine({
          price: position.openPrice,
          color: long ? 'rgba(52, 211, 153, 0.9)' : 'rgba(244, 63, 94, 0.9)',
          lineWidth: 1,
          lineStyle: LineStyle.Solid,
          axisLabelVisible: true,
          title: `${long ? 'Long' : 'Short'} ${position.volume}`,
        }),
      );
      if (position.takeProfit) {
        lines.push(
          series.createPriceLine({
            price: position.takeProfit,
            color: 'rgba(52, 211, 153, 0.45)',
            lineWidth: 1,
            lineStyle: LineStyle.LargeDashed,
            axisLabelVisible: false,
            title: 'TP',
          }),
        );
      }
      if (position.stopLoss) {
        lines.push(
          series.createPriceLine({
            price: position.stopLoss,
            color: 'rgba(244, 63, 94, 0.45)',
            lineWidth: 1,
            lineStyle: LineStyle.LargeDashed,
            axisLabelVisible: false,
            title: 'SL',
          }),
        );
      }
    }

    const drafts: Array<[number | undefined, string]> = [
      [draftTakeProfit, 'New TP'],
      [draftStopLoss, 'New SL'],
    ];
    for (const [price, title] of drafts) {
      if (price === undefined || !Number.isFinite(price) || price <= 0) continue;
      lines.push(
        series.createPriceLine({
          price,
          color: CHART_COLORS.accent,
          lineWidth: 1,
          lineStyle: LineStyle.Dashed,
          axisLabelVisible: true,
          title,
        }),
      );
    }

    overlayLinesRef.current = lines;
    // overlayKey captures every input; seriesVersion re-runs after a new series is built.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [overlayKey, seriesVersion]);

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
        {isLoading && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-[rgb(7_7_10/0.55)] backdrop-blur-[2px]">
            <div className="neu-sm flex items-center gap-2.5 rounded-xl px-3.5 py-2 text-xs text-zinc-300">
              <span className="size-3.5 animate-spin rounded-full border-2 border-zinc-300 border-t-transparent" />
              Loading chart
            </div>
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

function ChartTooltip({
  hover,
  rangeOpen,
  left,
}: {
  hover: HoverState;
  rangeOpen: number | null;
  left: number;
}): ReactElement {
  const { candle } = hover;
  const candleChange = candle.open ? ((candle.close - candle.open) / candle.open) * 100 : 0;
  const fromOpen = rangeOpen ? ((candle.close - rangeOpen) / rangeOpen) * 100 : null;
  const up = candle.close >= candle.open;
  return (
    <div
      className="pointer-events-none absolute top-4 z-10 rounded-xl border border-white/10 bg-[rgb(12_12_16/0.88)] p-3 shadow-[0_16px_40px_-12px_rgba(0,0,0,0.8)] backdrop-blur-md transition-[left] duration-75"
      style={{ left: Math.max(left, 8), width: TOOLTIP_WIDTH }}
    >
      <p className="font-mono text-[10px] text-zinc-500">{formatCandleTime(candle.time)}</p>
      <div className="mt-1 flex items-baseline justify-between gap-2">
        <span className="tabular font-mono text-base font-medium text-zinc-50">
          {formatMarketPrice(candle.close)}
        </span>
        <span className={cx('tabular font-mono text-[11px]', up ? 'text-profit' : 'text-loss')}>
          {formatSignedPercent(candleChange)}
        </span>
      </div>
      <dl className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 border-t border-white/[0.06] pt-2 font-mono text-[10px]">
        {(
          [
            ['O', candle.open],
            ['H', candle.high],
            ['L', candle.low],
            ['C', candle.close],
          ] as const
        ).map(([k, v]) => (
          <div key={k} className="flex justify-between gap-1">
            <dt className="text-zinc-500">{k}</dt>
            <dd className="tabular text-zinc-200">{formatMarketPrice(v)}</dd>
          </div>
        ))}
      </dl>
      {fromOpen !== null ? (
        <p className="mt-2 flex justify-between font-mono text-[10px] text-zinc-500">
          vs range open
          <span className={fromOpen >= 0 ? 'text-profit' : 'text-loss'}>
            {formatSignedPercent(fromOpen)}
          </span>
        </p>
      ) : null}
    </div>
  );
}

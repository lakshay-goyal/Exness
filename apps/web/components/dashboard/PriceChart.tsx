'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import type { ReactElement } from 'react';
import axios from 'axios';
import { createChart, ColorType, CrosshairMode, LineStyle, LineType } from 'lightweight-charts';
import type { CandlestickData, IPriceLine, ISeriesApi, UTCTimestamp } from 'lightweight-charts';
import type { Candle } from '@repo/types';
import { Activity, ChartCandlestick, ChartSpline } from 'lucide-react';
import { backendRequestHeaders, getBackendUrl } from '@/lib/backend-api';
import {
  cx,
  formatMarketPrice,
  formatSignedPercent,
  getMarketCode,
  isCanceledRequest,
} from './format';
import { intervalSeconds, type CryptoAsset, type Timeframe } from './types';
import { CoinGlyph, DeltaPill, LiveDot, Panel, Segmented } from './ui';

type CandleResponse = {
  data?:
    | Candle[]
    | {
        data?: Candle[];
      };
};

type ChartMode = 'candles' | 'area';

type SeriesHandle =
  | { kind: 'candles'; api: ISeriesApi<'Candlestick'> }
  | { kind: 'area'; api: ISeriesApi<'Area'> };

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
  line: 'rgba(244, 244, 245, 0.92)',
};

type PriceChartProps = {
  asset: CryptoAsset | null;
  assets: CryptoAsset[];
  onSelectAsset: (asset: CryptoAsset) => void;
  timeframe: Timeframe;
  sessionChangePct: number | null;
};

export function PriceChart({
  asset,
  assets,
  onSelectAsset,
  timeframe,
  sessionChangePct,
}: PriceChartProps): ReactElement {
  const selectedAsset = asset?.symbol || 'BTCUSDT';
  const livePrice = asset?.price;
  const liveBid = asset?.bid;
  const liveAsk = asset?.ask;
  const liveUpdatedAt = asset?.lastUpdated;

  const chartRef = useRef<HTMLDivElement | null>(null);
  const seriesRef = useRef<SeriesHandle | null>(null);
  const lastCandleRef = useRef<CandlestickData | null>(null);
  const candleMapRef = useRef<Map<number, CandlestickData>>(new Map());
  const currentPriceLineRef = useRef<IPriceLine | null>(null);
  const bidPriceLineRef = useRef<IPriceLine | null>(null);
  const askPriceLineRef = useRef<IPriceLine | null>(null);
  const livePriceRef = useRef<number | undefined>(livePrice);
  const liveBidRef = useRef<number | undefined>(liveBid);
  const liveAskRef = useRef<number | undefined>(liveAsk);
  const liveUpdatedAtRef = useRef<number | undefined>(liveUpdatedAt);
  const [mode, setMode] = useState<ChartMode>('area');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hoverCandle, setHoverCandle] = useState<CandlestickData | null>(null);
  const [lastCandle, setLastCandle] = useState<CandlestickData | null>(null);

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

      if (handle.kind === 'candles') {
        handle.api.update(nextCandle);
      } else {
        handle.api.update({ time: nextCandle.time, value: nextCandle.close });
      }
      lastCandleRef.current = nextCandle;
      candleMapRef.current.set(nextCandle.time as number, nextCandle);
      setLastCandle(nextCandle);
    },
    [timeframe],
  );

  useEffect(() => {
    if (!chartRef.current) return;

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
        vertLines: { color: CHART_COLORS.grid },
        horzLines: { color: CHART_COLORS.grid },
      },
      timeScale: {
        timeVisible: true,
        secondsVisible: false,
        borderVisible: false,
      },
      rightPriceScale: {
        borderVisible: false,
        scaleMargins: { top: 0.14, bottom: 0.08 },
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
            kind: 'area',
            api: chart.addAreaSeries({
              lineType: LineType.Curved,
              lineColor: CHART_COLORS.line,
              lineWidth: 2,
              topColor: 'rgba(244, 244, 245, 0.20)',
              bottomColor: 'rgba(244, 244, 245, 0.0)',
              priceLineVisible: false,
              crosshairMarkerRadius: 4,
              crosshairMarkerBorderColor: '#09090b',
              crosshairMarkerBorderWidth: 2,
              crosshairMarkerBackgroundColor: '#fafafa',
            }),
          };

    seriesRef.current = handle;
    lastCandleRef.current = null;
    candleMapRef.current = new Map();
    currentPriceLineRef.current = null;
    bidPriceLineRef.current = null;
    askPriceLineRef.current = null;
    setHoverCandle(null);
    setLastCandle(null);
    let isDisposed = false;

    chart.subscribeCrosshairMove((param) => {
      if (!param.time || !param.point) {
        setHoverCandle(null);
        return;
      }
      setHoverCandle(candleMapRef.current.get(param.time as number) ?? null);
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

      if (handle.kind === 'candles') {
        handle.api.setData(candles);
      } else {
        handle.api.setData(candles.map((c) => ({ time: c.time, value: c.close })));
      }
      candleMapRef.current = new Map(candles.map((c) => [c.time as number, c]));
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
      chart.remove();
    };
  }, [applyLiveTickToChart, selectedAsset, timeframe, mode]);

  useEffect(() => {
    applyLiveTickToChart(livePrice, liveUpdatedAt, liveBid, liveAsk);
  }, [applyLiveTickToChart, liveAsk, liveBid, livePrice, liveUpdatedAt]);

  const readout = hoverCandle ?? lastCandle;
  const readoutUp = readout ? readout.close >= readout.open : true;
  const spread = asset ? Math.max(asset.ask - asset.bid, 0) : null;
  const switcherOptions = assets.map((a) => ({
    value: a.symbol,
    label: getMarketCode(a.symbol),
  }));

  return (
    <Panel id="markets" className="flex h-full min-h-[520px] scroll-mt-24 flex-col overflow-hidden">
      {/* Header */}
      <div className="flex flex-col gap-4 p-5 pb-3 sm:p-6 sm:pb-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <CoinGlyph symbol={selectedAsset} size="lg" glow />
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
              </div>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {switcherOptions.length > 1 ? (
              <Segmented
                ariaLabel="Market"
                size="xs"
                options={switcherOptions}
                value={selectedAsset}
                onChange={(symbol) => {
                  const next = assets.find((a) => a.symbol === symbol);
                  if (next) onSelectAsset(next);
                }}
              />
            ) : null}
            <Segmented<ChartMode>
              ariaLabel="Chart type"
              size="xs"
              value={mode}
              onChange={setMode}
              options={[
                {
                  value: 'area',
                  label: (
                    <>
                      <ChartSpline className="size-3.5" /> Area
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
            <span className="tabular ml-auto text-zinc-500">
              {new Date((readout.time as number) * 1000).toLocaleString('en-US', {
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
                hour12: false,
              })}
            </span>
          ) : null}
        </div>
      </div>

      {/* Chart */}
      <div className="relative min-h-[320px] flex-1 px-2 pb-2">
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
      </div>
    </Panel>
  );
}

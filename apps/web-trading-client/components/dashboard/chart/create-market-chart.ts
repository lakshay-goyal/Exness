'use client';

import type {
  ChartMode,
  SeriesHandle,
} from '@repo/shared-contracts/web-trading-client/components/dashboard/chart/PriceChart';
import { ColorType, createChart, CrosshairMode, LineStyle, LineType } from 'lightweight-charts';

import { CHART_COLORS } from './chart-options';

export function createMarketChart(host: HTMLDivElement, mode: ChartMode) {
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

  return { chart, handle };
}

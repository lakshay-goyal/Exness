'use client';

import type { CandlestickData, SeriesMarker, Time } from 'lightweight-charts';

import { formatMarketPrice } from '../shared/format';

/** Highest-high / lowest-low markers across the loaded candle range. */
export function extremeMarkers(candles: Iterable<CandlestickData>): SeriesMarker<Time>[] {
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

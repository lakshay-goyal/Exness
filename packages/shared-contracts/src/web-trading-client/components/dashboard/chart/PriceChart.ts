import type {
  CryptoAsset,
  OpenOrder,
} from '@repo/shared-contracts/trading-client-state/shared/models/trading-view-models';
import type { Timeframe } from '@repo/shared-contracts/web-trading-client/components/dashboard/shared/types';
import type { CandlestickData, ISeriesApi } from 'lightweight-charts';

export type ChartMode = 'curve' | 'candles';

export type SeriesHandle =
  | { kind: 'candles'; api: ISeriesApi<'Candlestick'> }
  | { kind: 'curve'; api: ISeriesApi<'Baseline'> };

export interface HoverState {
  candle: CandlestickData;
  x: number;
  y: number;
  width: number;
}

export interface PriceChartProps {
  asset: CryptoAsset | null;
  timeframe: Timeframe;
  sessionChangePct: number | null;
  /** All open positions; the chart draws the ones on the charted market. */
  positions: OpenOrder[];
  /** Take-profit / stop-loss being typed in the order ticket, previewed on the chart. */
  draftTakeProfit?: number;
  draftStopLoss?: number;
}

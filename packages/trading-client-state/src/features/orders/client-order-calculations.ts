import type { OrderSide } from '@repo/shared-contracts';
import type { PricedOrder } from '@repo/shared-contracts/trading-client-state/features/orders/client-order-calculations';
import { marketSymbolMapper, orderCalculator } from '@repo/trading-domain';

import type { CryptoAsset, OpenOrder, TradeSide } from '../../shared/models/trading-view-models';

/**
 * Thin adapters from the client model onto `@repo/trading-domain`, so margin and
 * PnL in every client use the exact rule the engine applies.
 */

const toOrderSide = (side: TradeSide): OrderSide => (side === 'Buy' ? 'buy' : 'sell');

export const toTradeSide = (side: OrderSide): TradeSide => (side === 'buy' ? 'Buy' : 'Sell');

export const getOrderPnl = (order: PricedOrder, exitPrice: number): number =>
  orderCalculator.getProfitLoss(
    { type: toOrderSide(order.type), quantity: order.volume, openPrice: order.openPrice },
    exitPrice,
  );

/** Balance the engine reserved for this position (full notional; leverage does not reduce it). */
export const getOrderMargin = (
  order: Pick<OpenOrder, 'volume' | 'openPrice' | 'leverage'>,
): number => orderCalculator.getMargin(order.volume, order.openPrice, order.leverage);

/** A position closes on the bid when long and on the ask when short. */
export const getExitPrice = (side: TradeSide, asset: Pick<CryptoAsset, 'bid' | 'ask'>): number =>
  side === 'Buy' ? asset.bid : asset.ask;

/** Live quote for any spelling of a symbol (BTC, BTCUSDT, BTC_USDC_PERP, …). */
export const findAssetForSymbol = (
  symbol: string,
  assets: Record<string, CryptoAsset>,
): CryptoAsset | undefined => {
  for (const candidate of marketSymbolMapper.getLiveAssetCandidates(symbol)) {
    const asset = assets[candidate];
    if (asset !== undefined) return asset;
  }
  const upper = symbol.toUpperCase();
  return Object.values(assets).find((asset) => asset.symbol.toUpperCase() === upper);
};

export const isSameMarket = (orderSymbol: string, assetSymbol: string): boolean =>
  marketSymbolMapper.getLiveAssetCandidates(orderSymbol).includes(assetSymbol);

import type { OrderSide } from '@repo/shared-contracts';
import type {
  TicketEstimate,
  TicketValidation,
} from '@repo/shared-contracts/trading-client-state/features/order-ticket/order-ticket-validation';
import { orderCalculator } from '@repo/trading-domain';

import type { CryptoAsset } from '../../shared/models/trading-view-models';
import type { TicketState } from './order-ticket-draft-slice';

/** Positive finite number from a typed field, else undefined (empty or invalid). */
export const parsePositiveOrderTicketPrice = (value: string): number | undefined => {
  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : undefined;
};

const parseOptional = (value: string): number | undefined =>
  value.trim() === '' ? undefined : Number.parseFloat(value);

const hasLiveQuote = (asset: Pick<CryptoAsset, 'bid' | 'ask'>): boolean =>
  Number.isFinite(asset.bid) && Number.isFinite(asset.ask) && asset.bid > 0 && asset.ask > 0;

/**
 * Checks the typed ticket against the live quote and builds the create-order
 * body. The backend re-validates; this only saves a round trip and gives the
 * user a precise message.
 */
export const validateOrderTicketForSubmission = (
  ticket: TicketState,
  asset: CryptoAsset | undefined,
  side: OrderSide,
): TicketValidation => {
  if (asset === undefined) return { ok: false, error: 'Select a market first.' };

  const fail = (error: string): TicketValidation => ({ ok: false, error });
  const volume = Number.parseFloat(ticket.volume);
  const leverage = Number(ticket.leverage.trim());
  const takeProfit = parseOptional(ticket.takeProfit);
  const stopLoss = parseOptional(ticket.stopLoss);
  const slippage = parseOptional(ticket.slippage);
  const entryPrice = side === 'buy' ? asset.ask : asset.bid;

  if (!hasLiveQuote(asset)) {
    return fail('Live bid and ask prices are not available yet. Please wait for market data.');
  }
  if (!Number.isFinite(volume) || volume <= 0) return fail('Volume must be greater than 0.');
  if (!Number.isInteger(leverage) || leverage <= 0) {
    return fail('Leverage must be a positive whole number.');
  }
  if (slippage !== undefined && (!Number.isFinite(slippage) || slippage < 0)) {
    return fail('Slippage must be zero or a positive number.');
  }
  if (
    (takeProfit !== undefined && (!Number.isFinite(takeProfit) || takeProfit <= 0)) ||
    (stopLoss !== undefined && (!Number.isFinite(stopLoss) || stopLoss <= 0))
  ) {
    return fail('Take profit and stop loss must be positive numbers.');
  }
  if (
    takeProfit !== undefined &&
    (side === 'buy' ? takeProfit <= entryPrice : takeProfit >= entryPrice)
  ) {
    return fail(
      side === 'buy'
        ? 'For buy orders, take profit must be above the buy price.'
        : 'For sell orders, take profit must be below the sell price.',
    );
  }
  if (
    stopLoss !== undefined &&
    (side === 'buy' ? stopLoss >= entryPrice : stopLoss <= entryPrice)
  ) {
    return fail(
      side === 'buy'
        ? 'For buy orders, stop loss must be below the buy price.'
        : 'For sell orders, stop loss must be above the sell price.',
    );
  }

  return {
    ok: true,
    body: {
      symbol: asset.symbol,
      type: side,
      quantity: volume,
      leverage,
      bid: asset.bid,
      ask: asset.ask,
      slippage,
      takeProfit,
      stopLoss,
    },
  };
};

/** Estimates full-notional margin and remaining free margin for a draft ticket; unavailable inputs produce null estimates. */
export const estimateOrderTicketMargin = (
  ticket: TicketState,
  asset: Pick<CryptoAsset, 'price'> | null | undefined,
  freeMargin: number | null,
): TicketEstimate => {
  const parsedVolume = Number.parseFloat(ticket.volume);
  const volume = Number.isFinite(parsedVolume) ? parsedVolume : 0;
  const parsedLeverage = Number(ticket.leverage.trim());
  const leverage = Number.isInteger(parsedLeverage) && parsedLeverage > 0 ? parsedLeverage : null;
  const marginRequired =
    asset != null ? orderCalculator.getMargin(volume, asset.price, leverage ?? 1) : null;
  const freeMarginAfter =
    freeMargin !== null && marginRequired !== null ? freeMargin - marginRequired : null;
  return { volume, leverage, marginRequired, freeMarginAfter };
};

export type {
  TicketEstimate,
  TicketValidation,
} from '@repo/shared-contracts/trading-client-state/features/order-ticket/order-ticket-validation';

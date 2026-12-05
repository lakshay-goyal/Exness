import type { OrderSide } from '@repo/shared-contracts';
import type {
  TicketEstimate,
  TicketValidation,
} from '@repo/shared-contracts/trading-client-state/features/order-ticket/order-ticket-validation';
import { orderCalculator } from '@repo/trading-domain';

import type { CryptoAsset } from '../../shared/models/trading-view-models';
import type { TicketState } from './order-ticket-draft-slice';

const PLAIN_DECIMAL = /^(\d+\.?\d*|\.\d+)$/;
const THOUSANDS_GROUPED = /^\d{1,3}(,\d{3})+$/;

/**
 * Strict number from a typed ticket field: plain digits with one optional
 * decimal separator. A single comma is read as the decimal separator (`1,5` is
 * 1.5) unless it looks like thousands grouping (`60,000`), which is ambiguous
 * and rejected, as are exponents, signs and trailing text (`1e3`, `0.01abc`).
 * Returns null for empty or invalid input; never truncates like parseFloat.
 */
export const parseOrderTicketNumber = (value: string): number | null => {
  const trimmed = value.trim();
  if (trimmed === '' || THOUSANDS_GROUPED.test(trimmed)) return null;
  const commas = trimmed.split(',').length - 1;
  const normalized = commas === 1 && !trimmed.includes('.') ? trimmed.replace(',', '.') : trimmed;
  if (!PLAIN_DECIMAL.test(normalized)) return null;
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : null;
};

/** Positive finite number from a typed field, else undefined (empty or invalid). */
export const parsePositiveOrderTicketPrice = (value: string): number | undefined => {
  const parsed = parseOrderTicketNumber(value);
  return parsed !== null && parsed > 0 ? parsed : undefined;
};

/** undefined for an empty field, NaN for one that is not a valid number. */
const parseOptional = (value: string): number | undefined =>
  value.trim() === '' ? undefined : (parseOrderTicketNumber(value) ?? Number.NaN);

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
  const volume = parseOrderTicketNumber(ticket.volume);
  const leverage = Number(ticket.leverage.trim());
  const takeProfit = parseOptional(ticket.takeProfit);
  const stopLoss = parseOptional(ticket.stopLoss);
  const slippage = parseOptional(ticket.slippage);
  const entryPrice = side === 'buy' ? asset.ask : asset.bid;

  if (!hasLiveQuote(asset)) {
    return fail('Live bid and ask prices are not available yet. Please wait for market data.');
  }
  if (volume === null) return fail('Volume must be a number, for example 0.01.');
  if (volume <= 0) return fail('Volume must be greater than 0.');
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
  const volume = parseOrderTicketNumber(ticket.volume) ?? 0;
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

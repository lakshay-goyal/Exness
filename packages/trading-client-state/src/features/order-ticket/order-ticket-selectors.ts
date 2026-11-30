import type { TradingState } from '../../store/trading-store-contracts';
import type { TicketState } from './order-ticket-draft-slice';
import { parsePositiveOrderTicketPrice } from './order-ticket-validation';

/* ---------------------------------------------------------------- ticket */

export const selectTicket = (state: TradingState): TicketState => state.ticket;

export const selectDraftTakeProfit = (state: TradingState): number | undefined =>
  parsePositiveOrderTicketPrice(state.ticket.takeProfit);

export const selectDraftStopLoss = (state: TradingState): number | undefined =>
  parsePositiveOrderTicketPrice(state.ticket.stopLoss);

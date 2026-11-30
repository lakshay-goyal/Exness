import type { CreateTradePayload } from '@repo/shared-contracts';

export type TicketValidation =
  | { ok: true; body: CreateTradePayload }
  | { ok: false; error: string };

export interface TicketEstimate {
  volume: number;
  leverage: number | null;
  /** Balance the engine will reserve for this order (full notional at the mid price). */
  marginRequired: number | null;
  /** Free margin left after the order fills. */
  freeMarginAfter: number | null;
}

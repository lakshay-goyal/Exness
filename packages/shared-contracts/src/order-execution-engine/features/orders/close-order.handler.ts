import type { ClosedOrder, CloseReason } from '@repo/shared-contracts';

export interface CloseOpenOrderOptions {
  orderId: string;
  userId: string;
  closeReason?: CloseReason;
}

export type CloseOutcome =
  | { success: true; order: ClosedOrder }
  | { success: false; error: string };

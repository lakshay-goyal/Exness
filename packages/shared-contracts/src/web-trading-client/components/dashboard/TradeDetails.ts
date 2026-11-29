import type {
  CloseOrder,
  OpenOrder,
} from '@repo/shared-contracts/trading-client-state/trading-view-models';

export type Trade = OpenOrder | CloseOrder;

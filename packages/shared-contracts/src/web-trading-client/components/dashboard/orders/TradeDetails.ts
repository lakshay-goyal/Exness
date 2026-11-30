import type {
  CloseOrder,
  OpenOrder,
} from '@repo/shared-contracts/trading-client-state/shared/models/trading-view-models';

export type Trade = OpenOrder | CloseOrder;

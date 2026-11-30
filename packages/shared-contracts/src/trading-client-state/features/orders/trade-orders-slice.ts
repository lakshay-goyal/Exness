import type { OrderSide } from '@repo/shared-contracts';
import type {
  CloseOrder,
  OpenOrder,
} from '@repo/shared-contracts/trading-client-state/shared/models/trading-view-models';

export interface ListState<T> {
  items: T[];
  /** True once the first response arrived. Skeletons only show before this. */
  loaded: boolean;
  /** Id of the request whose result is accepted; null when idle. */
  requestId: string | null;
  error: string | null;
}

export interface TradesState {
  open: ListState<OpenOrder>;
  closed: ListState<CloseOrder>;
  /** Side of the order being placed, or null. One submit at a time. */
  creatingSide: OrderSide | null;
  /** Orders with a close request in flight (per row, not one global spinner). */
  closingIds: string[];
}

export interface CreateOrderArgs {
  side: OrderSide;
  /** Market to trade; defaults to the selected market. */
  symbol?: string;
}

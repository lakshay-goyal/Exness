import type { CloseOrder, OpenOrder } from '@repo/types/state/model';

export type Trade = OpenOrder | CloseOrder;

import type { OpenOrder } from '@repo/types/state/model';

export type PricedOrder = Pick<OpenOrder, 'type' | 'volume' | 'openPrice'>;

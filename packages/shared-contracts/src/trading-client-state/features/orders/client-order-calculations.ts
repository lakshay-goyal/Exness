import type { OpenOrder } from '@repo/shared-contracts/trading-client-state/shared/models/trading-view-models';

export type PricedOrder = Pick<OpenOrder, 'type' | 'volume' | 'openPrice'>;

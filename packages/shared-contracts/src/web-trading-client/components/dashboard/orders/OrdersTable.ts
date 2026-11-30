import type { TradeSelection } from '@repo/shared-contracts/trading-client-state/shared/models/trading-view-models';

export type SelectHandler = (selection: TradeSelection) => void;

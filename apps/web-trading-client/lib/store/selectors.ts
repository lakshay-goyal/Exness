import type { CloseOrder, OpenOrder } from '@repo/trading-client-state';
import { selectClosedOrderById, selectLiveOpenOrderById } from '@repo/trading-client-state';

import type { RootState } from './index';

/** Shared selectors live in `@repo/trading-client-state`; only selectors that read the web `ui` slice are here. */
export const selectSelectedTrade = (state: RootState): OpenOrder | CloseOrder | null => {
  const selection = state.ui.selectedTrade;
  if (!selection) return null;
  if (selection.status === 'open') return selectLiveOpenOrderById(state, selection.id) ?? null;
  return selectClosedOrderById(state, selection.id) ?? null;
};

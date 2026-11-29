import type { ClosedOrder, OpenOrder, PriceUpdate, TradingUser } from '@repo/shared-contracts';

// Mutable engine collections start empty and are hydrated from Convex at boot
// (apps/order-execution-engine/src/features/engine-state/restore-engine-state.ts).
export const users: TradingUser[] = [];
export const openOrders: OpenOrder[] = [];
export const closeOrders: ClosedOrder[] = [];
export const prices: PriceUpdate[] = [];

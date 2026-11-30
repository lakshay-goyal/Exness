'use client';

/**
 * Store-connected wrappers around the presentational dashboard components.
 * Each one subscribes only to the slice of state it renders, so a price tick
 * re-renders the price widgets and nothing else (the page itself never does).
 */

import {
  estimateOrderTicketMargin,
  selectAccountMetrics,
  selectBalance,
  selectBalanceLoading,
  selectChartPositions,
  selectClosedLoading,
  selectCreatingOrder,
  selectDraftStopLoss,
  selectDraftTakeProfit,
  selectFreeMargin,
  selectHistory,
  selectIsClosing,
  selectLastMarketUpdate,
  selectLiveOpenOrders,
  selectMarket,
  selectMarketConnected,
  selectOpenLoading,
  selectSelectedAsset,
  selectSelectedSymbol,
  selectSortedAssets,
  selectTicket,
  type TicketField,
  ticketFieldChanged,
} from '@repo/trading-client-state';
import { type ReactElement, useCallback } from 'react';

import { useAppDispatch, useAppSelector } from '@/lib/store/hooks';
import { selectSelectedTrade } from '@/lib/store/selectors';
import {
  mobileNavSet,
  navChanged,
  sidebarToggled,
  timeframeChanged,
  tradeSelected,
} from '@/lib/store/slices/uiSlice';

import { PriceChart } from '../chart/PriceChart';
import { MarketCards } from '../markets/MarketCards';
import { Sidebar } from '../markets/Sidebar';
import { sessionChangePct, TickerStrip } from '../markets/TickerStrip';
import { OrderTicket } from '../order-ticket/OrderTicket';
import { TradeDetails } from '../orders/TradeDetails';
import { KpiCardsSkeleton, OrderTicketSkeleton } from '../shared/LoadingSkeletons';
import type { CryptoAsset, Timeframe } from '../shared/types';
import { KpiCards } from './KpiCards';
import { PageHeader, Topbar } from './Topbar';

function useSelectAsset(): (asset: CryptoAsset) => void {
  const dispatch = useAppDispatch();
  return useCallback((asset: CryptoAsset) => dispatch(selectMarket(asset.symbol)), [dispatch]);
}

export function DashboardSidebar({
  email,
  onLogout,
}: {
  email?: string | null;
  onLogout: () => void;
}): ReactElement {
  const dispatch = useAppDispatch();
  const collapsed = useAppSelector((state) => state.ui.sidebarCollapsed);
  const mobileOpen = useAppSelector((state) => state.ui.mobileNavOpen);
  const active = useAppSelector((state) => state.ui.activeNav);
  const assets = useAppSelector(selectSortedAssets);
  const history = useAppSelector(selectHistory);
  const selectedSymbol = useAppSelector(selectSelectedSymbol);
  const positions = useAppSelector(selectLiveOpenOrders);
  const onSelectAsset = useSelectAsset();
  const onToggleCollapsed = useCallback(() => dispatch(sidebarToggled()), [dispatch]);
  const onCloseMobile = useCallback(() => dispatch(mobileNavSet(false)), [dispatch]);
  const onNavigate = useCallback(
    (key: Parameters<typeof navChanged>[0]) => dispatch(navChanged(key)),
    [dispatch],
  );

  return (
    <Sidebar
      collapsed={collapsed}
      onToggleCollapsed={onToggleCollapsed}
      mobileOpen={mobileOpen}
      onCloseMobile={onCloseMobile}
      active={active}
      onNavigate={onNavigate}
      email={email}
      onLogout={onLogout}
      assets={assets}
      history={history}
      selectedSymbol={selectedSymbol ?? undefined}
      onSelectAsset={onSelectAsset}
      positions={positions}
    />
  );
}

export function DashboardTopbar(): ReactElement {
  const dispatch = useAppDispatch();
  const balance = useAppSelector(selectBalance);
  const balanceLoading = useAppSelector(selectBalanceLoading);
  const connected = useAppSelector(selectMarketConnected);
  const onOpenMobile = useCallback(() => dispatch(mobileNavSet(true)), [dispatch]);
  return (
    <Topbar
      onOpenMobile={onOpenMobile}
      balance={balance}
      balanceLoading={balanceLoading}
      connected={connected}
    />
  );
}

export function DashboardTickerStrip(): ReactElement {
  const assets = useAppSelector(selectSortedAssets);
  const history = useAppSelector(selectHistory);
  const selectedSymbol = useAppSelector(selectSelectedSymbol);
  const onSelect = useSelectAsset();
  return (
    <TickerStrip
      assets={assets}
      history={history}
      selectedSymbol={selectedSymbol ?? undefined}
      onSelect={onSelect}
    />
  );
}

export function DashboardPageHeader({ name }: { name: string }): ReactElement {
  const dispatch = useAppDispatch();
  const lastUpdate = useAppSelector(selectLastMarketUpdate);
  const timeframe = useAppSelector((state) => state.ui.timeframe);
  const onTimeframeChange = useCallback(
    (value: Timeframe) => dispatch(timeframeChanged(value)),
    [dispatch],
  );
  return (
    <PageHeader
      name={name}
      lastUpdate={lastUpdate}
      timeframe={timeframe}
      onTimeframeChange={onTimeframeChange}
    />
  );
}

export function DashboardKpiCards(): ReactElement {
  const metrics = useAppSelector(selectAccountMetrics);
  const balanceLoading = useAppSelector(selectBalanceLoading);
  const openLoading = useAppSelector(selectOpenLoading);
  const closedLoading = useAppSelector(selectClosedLoading);
  if (balanceLoading || openLoading || closedLoading) return <KpiCardsSkeleton />;
  return (
    <KpiCards
      balance={metrics.balance}
      equity={metrics.equity}
      floatingPnl={metrics.floatingPnl}
      reservedMargin={metrics.reservedMargin}
      freeMargin={metrics.freeMargin}
      marginLevel={metrics.marginLevel}
      realizedPnl={metrics.realizedPnl}
      openCount={metrics.openCount}
    />
  );
}

export function DashboardPriceChart(): ReactElement {
  const asset = useAppSelector(selectSelectedAsset);
  const history = useAppSelector(selectHistory);
  const timeframe = useAppSelector((state) => state.ui.timeframe);
  const positions = useAppSelector(selectChartPositions);
  const draftTakeProfit = useAppSelector(selectDraftTakeProfit);
  const draftStopLoss = useAppSelector(selectDraftStopLoss);
  return (
    <PriceChart
      asset={asset}
      timeframe={timeframe}
      sessionChangePct={asset ? sessionChangePct(asset, history) : null}
      positions={positions}
      draftTakeProfit={draftTakeProfit}
      draftStopLoss={draftStopLoss}
    />
  );
}

export function DashboardOrderTicket({
  onSubmit,
}: {
  onSubmit: (side: 'buy' | 'sell') => void;
}): ReactElement {
  const dispatch = useAppDispatch();
  const asset = useAppSelector(selectSelectedAsset);
  const ticket = useAppSelector(selectTicket);
  const freeMargin = useAppSelector(selectFreeMargin);
  const loading = useAppSelector(selectCreatingOrder);

  const setField = useCallback(
    (field: TicketField) => (value: string) => dispatch(ticketFieldChanged({ field, value })),
    [dispatch],
  );

  // Margin is the full notional the engine reserves (`orderCalculator.getMargin`).
  const estimate = estimateOrderTicketMargin(ticket, asset, freeMargin);
  const leverageNumber = estimate.leverage ?? Number.NaN;

  if (!asset) return <OrderTicketSkeleton />;

  return (
    <OrderTicket
      asset={asset}
      orderVolume={ticket.volume}
      onOrderVolumeChange={setField('volume')}
      orderVolumeNumber={estimate.volume}
      leverage={ticket.leverage}
      onLeverageChange={setField('leverage')}
      leverageNumber={leverageNumber}
      leverageIsValid={estimate.leverage !== null}
      takeProfit={ticket.takeProfit}
      onTakeProfitChange={setField('takeProfit')}
      stopLoss={ticket.stopLoss}
      onStopLossChange={setField('stopLoss')}
      slippage={ticket.slippage}
      onSlippageChange={setField('slippage')}
      marginRequired={estimate.marginRequired}
      estimatedFreeMargin={estimate.freeMarginAfter}
      loading={loading}
      onSubmit={onSubmit}
    />
  );
}

export function DashboardMarketCards(): ReactElement {
  const assets = useAppSelector(selectSortedAssets);
  const history = useAppSelector(selectHistory);
  const selectedSymbol = useAppSelector(selectSelectedSymbol);
  const onSelect = useSelectAsset();
  return (
    <MarketCards
      assets={assets}
      history={history}
      selectedSymbol={selectedSymbol ?? undefined}
      onSelect={onSelect}
    />
  );
}

export function DashboardTradeDetails({
  onCloseTrade,
}: {
  onCloseTrade: (orderId: string) => void;
}): ReactElement {
  const dispatch = useAppDispatch();
  const trade = useAppSelector(selectSelectedTrade);
  const closing = useAppSelector((state) => (trade ? selectIsClosing(state, trade.id) : false));
  const onDismiss = useCallback(() => dispatch(tradeSelected(null)), [dispatch]);
  return (
    <TradeDetails
      trade={trade}
      closeLoading={closing}
      onDismiss={onDismiss}
      onCloseTrade={onCloseTrade}
    />
  );
}

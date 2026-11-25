'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { BackendClosedTrade, BackendOpenTrade } from '@repo/types';
import {
  getBinanceCombinedBookTickerUrl,
  marketSymbolMapper,
  parseBinanceBookTickerMessage,
} from '@repo/trading-core';
import axios from 'axios';
import { useRouter } from 'next/navigation';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { useAuth } from '@/context/AuthContext';
import { backendRequestHeaders, getBackendUrl } from '@/lib/backend-api';
import { AccountHealth } from '@/components/dashboard/AccountHealth';
import { EquityChart } from '@/components/dashboard/EquityChart';
import {
  displayNameFromEmail,
  findLiveAssetForOrder,
  getLiveAssetCandidates,
  getOrderMargin,
  getOrderPnl,
  isCanceledRequest,
  normalizeMarketPrice,
} from '@/components/dashboard/format';
import { KpiCards } from '@/components/dashboard/KpiCards';
import { MarketCards } from '@/components/dashboard/MarketCards';
import { OrdersTable } from '@/components/dashboard/OrdersTable';
import { OrderTicket } from '@/components/dashboard/OrderTicket';
import { PriceChart } from '@/components/dashboard/PriceChart';
import { Sidebar, type NavKey } from '@/components/dashboard/Sidebar';
import { sessionChangePct, TickerStrip } from '@/components/dashboard/TickerStrip';
import { PageHeader, Topbar } from '@/components/dashboard/Topbar';
import { TradeDetails } from '@/components/dashboard/TradeDetails';
import type {
  CloseOrder,
  CryptoAsset,
  OpenOrder,
  Timeframe,
  TradeSelection,
} from '@/components/dashboard/types';
import { usePriceHistory } from '@/components/dashboard/usePriceHistory';

type BackendOpenOrder = BackendOpenTrade;
type BackendClosedOrder = BackendClosedTrade;

type OpenOrdersResponse = {
  success?: boolean;
  data?: {
    message?: string;
  };
  message?: string;
};

type ClosedOrdersResponse = {
  success?: boolean;
  data?: {
    message?: BackendClosedOrder[];
  };
  message?: string | BackendClosedOrder[];
};

// eslint-disable-next-line @typescript-eslint/no-unnecessary-type-parameters -- caller picks the payload shape
const getTradePayloadMessage = <T,>(response: {
  data?: { data?: { message?: unknown }; message?: unknown };
}): T | undefined => {
  const nested = response.data?.data?.message;
  if (nested !== undefined) return nested as T;
  const topLevel = response.data?.message;
  if (topLevel !== undefined && topLevel !== 'Success') return topLevel as T;
  return undefined;
};

const Dashboard = () => {
  const [selectedCrypto, setSelectedCrypto] = useState<CryptoAsset | null>(null);
  const [realTimeCryptoData, setRealTimeCryptoData] = useState<Record<string, CryptoAsset>>({});
  const [orderVolume, setOrderVolume] = useState('0.01');
  const [leverage, setLeverage] = useState('100');
  const [takeProfit, setTakeProfit] = useState('');
  const [stopLoss, setStopLoss] = useState('');
  const [slippage, setSlippage] = useState('0.5');
  const [orders, setOrders] = useState<OpenOrder[]>([]);
  const [closeOrdersData, setCloseOrdersData] = useState<CloseOrder[]>([]);
  const [activeTab, setActiveTab] = useState('open');
  const [createOrderLoading, setCreateOrderLoading] = useState(false);
  const [closeOrderLoading, setCloseOrderLoading] = useState(false);
  const [openOrdersLoading, setOpenOrdersLoading] = useState(false);
  const [closedOrdersLoading, setClosedOrdersLoading] = useState(false);
  const [selectedTradeRef, setSelectedTradeRef] = useState<TradeSelection | null>(null);
  // Shell / presentation state
  const [timeframe, setTimeframe] = useState<Timeframe>('1m');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [activeNav, setActiveNav] = useState<NavKey>('dashboard');

  const router = useRouter();
  const { token, isAuthenticated, balance, balanceLoading, fetchBalance, user, logout } = useAuth();

  const openOrdersControllerRef = useRef<AbortController | null>(null);
  const closeOrdersControllerRef = useRef<AbortController | null>(null);
  const selectedSymbolRef = useRef<string | null>(null);
  const lastFetchTimeRef = useRef<{ open: number; close: number }>({
    open: 0,
    close: 0,
  });

  const priceHistory = usePriceHistory(realTimeCryptoData);

  const cryptoAssets = useMemo(
    () => Object.values(realTimeCryptoData).sort((a, b) => a.symbol.localeCompare(b.symbol)),
    [realTimeCryptoData],
  );
  const liveOrders = useMemo(
    () =>
      orders.map((order) => {
        const liveAsset = findLiveAssetForOrder(order, realTimeCryptoData);
        const currentPrice = liveAsset
          ? order.type === 'Buy'
            ? liveAsset.bid
            : liveAsset.ask
          : order.currentPrice;
        const pnl = getOrderPnl(order, currentPrice);

        return {
          ...order,
          currentPrice,
          pnl,
        };
      }),
    [orders, realTimeCryptoData],
  );
  const openActiveOrders = useMemo(
    () => liveOrders.filter((order) => order.status === 'open'),
    [liveOrders],
  );
  const selectedTrade = useMemo(() => {
    if (!selectedTradeRef) return null;

    if (selectedTradeRef.status === 'open') {
      return openActiveOrders.find((order) => order.id === selectedTradeRef.id) ?? null;
    }

    return closeOrdersData.find((order) => order.id === selectedTradeRef.id) ?? null;
  }, [closeOrdersData, openActiveOrders, selectedTradeRef]);
  const orderVolumeNumber = Number.parseFloat(orderVolume) || 0;
  const leverageNumber = Number.parseInt(leverage, 10);
  const leverageIsValid = Number.isInteger(leverageNumber) && leverageNumber > 0;
  const marginRequired = selectedCrypto
    ? (selectedCrypto.price * orderVolumeNumber) / (leverageIsValid ? leverageNumber : 1)
    : null;
  const reservedMargin = useMemo(
    () => openActiveOrders.reduce((total, order) => total + getOrderMargin(order), 0),
    [openActiveOrders],
  );
  const floatingPnl = useMemo(
    () => openActiveOrders.reduce((total, order) => total + order.pnl, 0),
    [openActiveOrders],
  );
  const realizedPnl = useMemo(
    () => closeOrdersData.reduce((total, order) => total + (order.pnl || 0), 0),
    [closeOrdersData],
  );
  // The backend balance is the user's available cash after open-order margin is
  // reserved. Add reserved margin only for equity, not for the Balance label.
  const accountBalance = balance;
  const accountEquity =
    accountBalance !== null ? accountBalance + reservedMargin + floatingPnl : null;
  const accountFreeMargin = accountBalance !== null ? accountBalance + floatingPnl : null;
  const accountMarginLevel =
    accountEquity !== null && reservedMargin > 0 ? (accountEquity / reservedMargin) * 100 : null;
  const estimatedFreeMargin =
    accountFreeMargin !== null && marginRequired !== null
      ? accountFreeMargin - marginRequired
      : null;
  const marketCount = cryptoAssets.length;
  const lastMarketUpdate = useMemo(
    () =>
      cryptoAssets.reduce<number | undefined>(
        (latest, asset) =>
          asset.lastUpdated && (!latest || asset.lastUpdated > latest) ? asset.lastUpdated : latest,
        undefined,
      ),
    [cryptoAssets],
  );

  useEffect(() => {
    selectedSymbolRef.current = selectedCrypto?.symbol ?? null;
  }, [selectedCrypto?.symbol]);

  const fetchOpenOrders = useCallback(async () => {
    if (!token || !isAuthenticated) return;

    if (openOrdersControllerRef.current) {
      openOrdersControllerRef.current.abort();
    }

    const now = Date.now();
    if (now - lastFetchTimeRef.current.open < 500) return;
    lastFetchTimeRef.current.open = now;

    const controller = new AbortController();
    openOrdersControllerRef.current = controller;

    setOpenOrdersLoading(true);
    try {
      const response = await axios.get<OpenOrdersResponse>(
        `${getBackendUrl()}/api/v1/trade/open/`,
        {
          headers: {
            ...backendRequestHeaders,
            Authorization: `Bearer ${token}`,
          },
          signal: controller.signal,
          timeout: 10000,
        },
      );

      const ordersMessage = getTradePayloadMessage<string>(response);
      if (ordersMessage) {
        const parsedOrders = JSON.parse(ordersMessage) as BackendOpenOrder[];

        setOrders(
          parsedOrders.map((orderData) => {
            const openPrice = normalizeMarketPrice(orderData.openPrice) ?? 0;
            const currentPrice = normalizeMarketPrice(orderData.currentPrice) ?? openPrice;

            return {
              id: orderData.orderId,
              symbol: orderData.symbol.toUpperCase(),
              type: orderData.type === 'buy' ? 'Buy' : 'Sell',
              volume: orderData.quantity,
              leverage: Number(orderData.leverage) || 100,
              openPrice,
              currentPrice,
              openTime: orderData.openTime ?? '',
              takeProfit: normalizeMarketPrice(orderData.takeProfit),
              stopLoss: normalizeMarketPrice(orderData.stopLoss),
              slippage: orderData.slippage ?? orderData.stippage ?? null,
              pnl:
                orderData.type === 'buy'
                  ? (currentPrice - openPrice) * orderData.quantity
                  : (openPrice - currentPrice) * orderData.quantity,
              status: 'open',
            };
          }),
        );
      } else {
        setOrders([]);
      }
    } catch (error: unknown) {
      if (!isCanceledRequest(error)) {
        console.warn('Open orders are unavailable:', error);
        setOrders([]);
      }
    } finally {
      setOpenOrdersLoading(false);
      if (openOrdersControllerRef.current === controller) {
        openOrdersControllerRef.current = null;
      }
    }
  }, [isAuthenticated, token]);

  const fetchCloseOrders = useCallback(async () => {
    if (!token || !isAuthenticated) return;

    if (closeOrdersControllerRef.current) {
      closeOrdersControllerRef.current.abort();
    }

    const now = Date.now();
    if (now - lastFetchTimeRef.current.close < 500) return;
    lastFetchTimeRef.current.close = now;

    const controller = new AbortController();
    closeOrdersControllerRef.current = controller;

    setClosedOrdersLoading(true);
    try {
      const response = await axios.get<ClosedOrdersResponse>(
        `${getBackendUrl()}/api/v1/trade/close`,
        {
          headers: {
            ...backendRequestHeaders,
            Authorization: `Bearer ${token}`,
          },
          signal: controller.signal,
          timeout: 10000,
        },
      );

      const closedOrders = getTradePayloadMessage<BackendClosedOrder[]>(response);
      if (Array.isArray(closedOrders)) {
        setCloseOrdersData(
          closedOrders.map((orderData) => ({
            id: orderData.orderId,
            symbol: orderData.symbol.toUpperCase(),
            type: orderData.type === 'buy' ? 'Buy' : 'Sell',
            volume: orderData.quantity,
            leverage: Number(orderData.leverage) || 100,
            openPrice: normalizeMarketPrice(orderData.openPrice) ?? 0,
            closePrice: normalizeMarketPrice(orderData.closePrice) ?? 0,
            openTime: orderData.openTime ?? '',
            closeTime: orderData.closeTime ?? '',
            takeProfit: normalizeMarketPrice(orderData.takeProfit),
            stopLoss: normalizeMarketPrice(orderData.stopLoss),
            slippage: orderData.slippage ?? orderData.stippage ?? null,
            pnl: orderData.profitLoss || 0,
            closeReason: orderData.closeReason || 'manual',
            status: 'closed',
          })),
        );
      } else {
        setCloseOrdersData([]);
      }
    } catch (error: unknown) {
      if (!isCanceledRequest(error)) {
        console.warn('Closed orders are unavailable:', error);
        setCloseOrdersData([]);
      }
    } finally {
      setClosedOrdersLoading(false);
      if (closeOrdersControllerRef.current === controller) {
        closeOrdersControllerRef.current = null;
      }
    }
  }, [isAuthenticated, token]);

  useEffect(() => {
    if (!isAuthenticated || !token) return;

    const refreshOrders = () => {
      fetchOpenOrders();
      fetchCloseOrders();
    };

    const timer = setTimeout(refreshOrders, 100);
    const interval = setInterval(() => {
      refreshOrders();
      fetchBalance();
    }, 3000);

    return () => {
      clearTimeout(timer);
      clearInterval(interval);
      openOrdersControllerRef.current?.abort();
      closeOrdersControllerRef.current?.abort();
    };
  }, [fetchBalance, fetchCloseOrders, fetchOpenOrders, isAuthenticated, token]);

  useEffect(() => {
    if (!isAuthenticated || !token) return;

    const ws = new WebSocket(getBinanceCombinedBookTickerUrl());

    ws.onmessage = (event) => {
      try {
        const parsed = parseBinanceBookTickerMessage(JSON.parse(event.data));
        if (!parsed) return;

        const symbol = parsed.asset;
        const bidPrice = parsed.bid;
        const askPrice = parsed.ask;
        const newPrice = parsed.price;

        setRealTimeCryptoData((prevData) => {
          const prevAsset = prevData[symbol];
          const marketName = marketSymbolMapper.getMarketName(symbol);

          if (prevAsset) {
            const change = newPrice - prevAsset.price;
            const changePercent = prevAsset.price === 0 ? 0 : (change / prevAsset.price) * 100;

            const updatedAsset: CryptoAsset = {
              ...prevAsset,
              price: newPrice,
              bid: bidPrice,
              ask: askPrice,
              change,
              changePercent,
              signal: change >= 0 ? 'buy' : 'sell',
              lastUpdated: Date.now(),
            };

            if (selectedSymbolRef.current === symbol) setSelectedCrypto(updatedAsset);

            return { ...prevData, [symbol]: updatedAsset };
          }

          return {
            ...prevData,
            [symbol]: {
              symbol,
              name: marketName,
              price: newPrice,
              bid: bidPrice,
              ask: askPrice,
              change: 0,
              changePercent: 0,
              signal: 'buy',
              lastUpdated: Date.now(),
            },
          };
        });

        setOrders((prevOrders) =>
          prevOrders.map((order) => {
            const matchesMarket = getLiveAssetCandidates(order.symbol).includes(symbol);
            if (!matchesMarket) return order;

            const currentPrice = order.type === 'Buy' ? bidPrice : askPrice;
            return {
              ...order,
              currentPrice,
              pnl: getOrderPnl(order, currentPrice),
            };
          }),
        );
      } catch (socketError) {
        console.error('Unable to parse Binance bookTicker tick:', socketError);
      }
    };

    return () => {
      ws.close();
    };
  }, [isAuthenticated, token]);

  useEffect(() => {
    if (selectedCrypto || cryptoAssets.length === 0) return;

    const nextAsset = realTimeCryptoData.BTC_USDC_PERP ?? cryptoAssets[0];
    if (nextAsset) setSelectedCrypto(nextAsset);
  }, [cryptoAssets, realTimeCryptoData, selectedCrypto]);

  const handleOrder = async (type: 'buy' | 'sell') => {
    if (!selectedCrypto) return;

    if (!token || !isAuthenticated) {
      router.push('/login');
      return;
    }

    const entryPrice = type === 'buy' ? selectedCrypto.ask : selectedCrypto.bid;
    const takeProfitValue = takeProfit ? Number.parseFloat(takeProfit) : undefined;
    const stopLossValue = stopLoss ? Number.parseFloat(stopLoss) : undefined;
    const slippageValue = slippage ? Number.parseFloat(slippage) : undefined;

    if (
      !Number.isFinite(selectedCrypto.bid) ||
      !Number.isFinite(selectedCrypto.ask) ||
      selectedCrypto.bid <= 0 ||
      selectedCrypto.ask <= 0
    ) {
      alert('Live bid and ask prices are not available yet. Please wait for market data.');
      return;
    }

    if (!Number.isFinite(orderVolumeNumber) || orderVolumeNumber <= 0) {
      alert('Volume must be greater than 0.');
      return;
    }

    if (!leverageIsValid) {
      alert('Leverage must be a positive whole number.');
      return;
    }

    if (slippageValue !== undefined && (!Number.isFinite(slippageValue) || slippageValue < 0)) {
      alert('Slippage must be zero or a positive number.');
      return;
    }

    if (
      (takeProfitValue !== undefined &&
        (!Number.isFinite(takeProfitValue) || takeProfitValue <= 0)) ||
      (stopLossValue !== undefined && (!Number.isFinite(stopLossValue) || stopLossValue <= 0))
    ) {
      alert('Take profit and stop loss must be positive numbers.');
      return;
    }

    if (
      takeProfitValue !== undefined &&
      (type === 'buy' ? takeProfitValue <= entryPrice : takeProfitValue >= entryPrice)
    ) {
      alert(
        type === 'buy'
          ? 'For buy orders, take profit must be above the buy price.'
          : 'For sell orders, take profit must be below the sell price.',
      );
      return;
    }

    if (
      stopLossValue !== undefined &&
      (type === 'buy' ? stopLossValue >= entryPrice : stopLossValue <= entryPrice)
    ) {
      alert(
        type === 'buy'
          ? 'For buy orders, stop loss must be below the buy price.'
          : 'For sell orders, stop loss must be above the sell price.',
      );
      return;
    }

    setCreateOrderLoading(true);
    try {
      const response = await axios.post(
        `${getBackendUrl()}/api/v1/trade/create`,
        {
          symbol: selectedCrypto.symbol,
          type,
          quantity: orderVolumeNumber,
          leverage: leverageNumber,
          bid: selectedCrypto.bid,
          ask: selectedCrypto.ask,
          slippage: slippageValue,
          takeProfit: takeProfitValue,
          stopLoss: stopLossValue,
        },
        {
          headers: backendRequestHeaders,
        },
      );

      if (response.data?.success || response.data?.data?.orderId || response.data?.message) {
        await fetchOpenOrders();
        await fetchBalance();
        alert('Order created successfully!');
      } else {
        alert('Failed to create order.');
      }
    } catch (error) {
      console.error('Error creating order:', error);
      const message = axios.isAxiosError(error)
        ? error.response?.data?.message || error.response?.data?.error
        : null;
      alert(message || 'Error creating order. Please try again.');
    } finally {
      setCreateOrderLoading(false);
    }
  };

  const handleCloseOrder = async (orderId: string) => {
    if (!token || !isAuthenticated) {
      router.push('/login');
      return;
    }

    setCloseOrderLoading(true);
    try {
      const response = await axios.post(
        `${getBackendUrl()}/api/v1/trade/close`,
        {
          orderId,
        },
        {
          headers: backendRequestHeaders,
        },
      );

      if (response.data.message) {
        alert('Order closed successfully!');
        await fetchOpenOrders();
        await fetchCloseOrders();
        await fetchBalance();
      } else {
        alert('Failed to close order.');
      }
    } catch (error) {
      console.error('Error closing order:', error);
      alert('Error closing order. Please try again.');
    } finally {
      setCloseOrderLoading(false);
    }
  };

  const closeMobileNav = useCallback(() => setMobileNavOpen(false), []);
  const dismissTradeDetails = useCallback(() => setSelectedTradeRef(null), []);
  const selectedSessionChange = selectedCrypto
    ? sessionChangePct(selectedCrypto, priceHistory)
    : null;

  return (
    <ProtectedRoute>
      <div className="bg-background text-foreground relative flex min-h-screen">
        <Sidebar
          collapsed={sidebarCollapsed}
          onToggleCollapsed={() => setSidebarCollapsed((value) => !value)}
          mobileOpen={mobileNavOpen}
          onCloseMobile={closeMobileNav}
          active={activeNav}
          onNavigate={setActiveNav}
          email={user?.email}
          onLogout={logout}
          marketCount={marketCount}
        />

        <div className="relative flex min-w-0 flex-1 flex-col">
          {/* ambient backdrop */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 -z-0 h-[520px] bg-[radial-gradient(60%_60%_at_70%_0%,rgba(139,92,246,0.07),transparent_70%)]"
          />

          <Topbar
            onOpenMobile={() => setMobileNavOpen(true)}
            balance={accountBalance}
            balanceLoading={balanceLoading}
            connected={marketCount > 0}
          />
          <TickerStrip
            assets={cryptoAssets}
            history={priceHistory}
            selectedSymbol={selectedCrypto?.symbol}
            onSelect={setSelectedCrypto}
          />

          <main className="relative flex flex-1 flex-col gap-4 p-4 sm:p-6">
            <PageHeader
              name={displayNameFromEmail(user?.email)}
              lastUpdate={lastMarketUpdate}
              timeframe={timeframe}
              onTimeframeChange={setTimeframe}
            />

            <KpiCards
              balance={accountBalance}
              equity={accountEquity}
              floatingPnl={floatingPnl}
              reservedMargin={reservedMargin}
              freeMargin={accountFreeMargin}
              marginLevel={accountMarginLevel}
              realizedPnl={realizedPnl}
              openCount={openActiveOrders.length}
            />

            <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_380px]">
              <PriceChart
                asset={selectedCrypto}
                assets={cryptoAssets}
                onSelectAsset={setSelectedCrypto}
                timeframe={timeframe}
                sessionChangePct={selectedSessionChange}
              />
              <OrderTicket
                asset={selectedCrypto}
                orderVolume={orderVolume}
                onOrderVolumeChange={setOrderVolume}
                orderVolumeNumber={orderVolumeNumber}
                leverage={leverage}
                onLeverageChange={setLeverage}
                leverageNumber={leverageNumber}
                leverageIsValid={leverageIsValid}
                takeProfit={takeProfit}
                onTakeProfitChange={setTakeProfit}
                stopLoss={stopLoss}
                onStopLossChange={setStopLoss}
                slippage={slippage}
                onSlippageChange={setSlippage}
                marginRequired={marginRequired}
                estimatedFreeMargin={estimatedFreeMargin}
                loading={createOrderLoading}
                onSubmit={handleOrder}
              />
            </div>

            <MarketCards
              assets={cryptoAssets}
              history={priceHistory}
              selectedSymbol={selectedCrypto?.symbol}
              onSelect={setSelectedCrypto}
            />

            <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_380px]">
              <EquityChart
                closedOrders={closeOrdersData}
                balance={accountBalance}
                reservedMargin={reservedMargin}
                equity={accountEquity}
              />
              <AccountHealth
                balance={accountBalance}
                equity={accountEquity}
                freeMargin={accountFreeMargin}
                reservedMargin={reservedMargin}
                marginLevel={accountMarginLevel}
                openOrders={openActiveOrders}
              />
            </div>

            <OrdersTable
              activeTab={activeTab}
              onTabChange={setActiveTab}
              openOrders={openActiveOrders}
              closedOrders={closeOrdersData}
              openLoading={openOrdersLoading}
              closedLoading={closedOrdersLoading}
              closeLoading={closeOrderLoading}
              onCloseOrder={handleCloseOrder}
              onSelect={setSelectedTradeRef}
            />

            <footer className="text-muted-foreground flex flex-wrap items-center justify-between gap-2 px-1 pt-2 pb-2 text-[11px]">
              <span>CryptoCFD · Prices streamed from Binance book ticker</span>
              <span>CFDs are leveraged products and carry a high level of risk.</span>
            </footer>
          </main>
        </div>
      </div>

      <TradeDetails
        trade={selectedTrade}
        closeLoading={closeOrderLoading}
        onDismiss={dismissTradeDetails}
        onCloseTrade={handleCloseOrder}
      />
    </ProtectedRoute>
  );
};

export default Dashboard;

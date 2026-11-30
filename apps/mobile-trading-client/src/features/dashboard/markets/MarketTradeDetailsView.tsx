import {
  createOrder,
  type CryptoAsset,
  estimateOrderTicketMargin,
  selectAccountMetrics,
  selectCreatingSide,
  selectFreeMargin,
  selectTicket,
  type TicketField,
  ticketFieldChanged,
} from '@repo/trading-client-state';
import { useCallback } from 'react';
import { Alert, Text, View } from 'react-native';

import { playTradePlacedHaptic } from '@/features/trading/services/trade-haptics';
import { PressableScaleMotion } from '@/shared/ui/PressMotion';
import { useAppDispatch, useAppSelector } from '@/store/store';

import { DashboardTabFrame } from '../shared/DashboardTabFrame';
import { formatCurrency, getPriceDigits } from '../shared/format';
import { MarketPriceCard } from './chart/MarketPriceCard';
import {
  StepperButton,
  SummaryRow,
  TradeInputRow,
  TradeKeyboardToolbar,
  TradeTextInput,
} from './order-entry/trade-entry-inputs';
import { TradeEntryScroll } from './order-entry/TradeEntryScroll';

export function MarketTradeDetailsView({
  market,
  onClose,
}: {
  market: CryptoAsset;
  onClose: () => void;
}) {
  const dispatch = useAppDispatch();
  const ticket = useAppSelector(selectTicket);
  const freeMargin = useAppSelector(selectFreeMargin);
  const reservedMargin = useAppSelector((state) => selectAccountMetrics(state).reservedMargin);
  const submitSide = useAppSelector(selectCreatingSide);

  // Margin is the full notional the engine reserves (`orderCalculator.getMargin`).
  const estimate = estimateOrderTicketMargin(ticket, market, freeMargin);
  const leverageNumber = estimate.leverage;
  const leverageIsValid = leverageNumber !== null;
  const marginRequired = estimate.marginRequired;
  const estimatedFreeMargin = estimate.freeMarginAfter;
  const setField = useCallback(
    (field: TicketField, value: string) => dispatch(ticketFieldChanged({ field, value })),
    [dispatch],
  );
  const priceDigits = getPriceDigits(market.price);
  const updateNumericValue = (
    value: string,
    fallback: number,
    delta: number,
    min: number,
    digits = 2,
  ) => {
    const parsed = Number.parseFloat(value);
    const next = Math.max(min, (Number.isFinite(parsed) ? parsed : fallback) + delta);
    return digits === 0 ? String(Math.round(next)) : next.toFixed(digits);
  };

  /** Validation, placing and the follow-up refresh all happen in the `createOrder` thunk. */
  const submitOrder = async (type: 'buy' | 'sell') => {
    try {
      await dispatch(createOrder({ side: type, symbol: market.symbol })).unwrap();
      playTradePlacedHaptic();
      Alert.alert(
        'Order created',
        `${type === 'buy' ? 'Buy' : 'Sell'} order created successfully.`,
      );
      onClose();
    } catch (error) {
      // A non-string rejection means a submit is already in flight: nothing to report.
      if (typeof error === 'string') Alert.alert('Unable to create order', error);
    }
  };

  return (
    <DashboardTabFrame includeTopSafeArea={false}>
      <View className="flex-1">
        <TradeEntryScroll>
          <View className="px-5">
            <MarketPriceCard market={market} />

            <View className="mt-5 rounded-[22px] bg-[#292C2B] px-4 py-4">
              <Text className="text-[18px] font-black text-white">New trade</Text>

              <View className="mt-4 gap-3">
                <TradeInputRow label="Volume">
                  <StepperButton
                    disabled={submitSide !== null}
                    label="-"
                    onPress={() =>
                      setField('volume', updateNumericValue(ticket.volume, 0.01, -0.01, 0.01, 2))
                    }
                  />
                  <TradeTextInput
                    editable={submitSide === null}
                    keyboardType="decimal-pad"
                    onChangeText={(value) => setField('volume', value)}
                    value={ticket.volume}
                  />
                  <StepperButton
                    disabled={submitSide !== null}
                    label="+"
                    onPress={() =>
                      setField('volume', updateNumericValue(ticket.volume, 0.01, 0.01, 0.01, 2))
                    }
                  />
                </TradeInputRow>

                <TradeInputRow label="Leverage">
                  <StepperButton
                    disabled={submitSide !== null}
                    label="-"
                    onPress={() =>
                      setField('leverage', updateNumericValue(ticket.leverage, 100, -1, 1, 0))
                    }
                  />
                  <TradeTextInput
                    editable={submitSide === null}
                    keyboardType="number-pad"
                    onChangeText={(value) => setField('leverage', value)}
                    value={ticket.leverage}
                  />
                  <StepperButton
                    disabled={submitSide !== null}
                    label="+"
                    onPress={() =>
                      setField('leverage', updateNumericValue(ticket.leverage, 100, 1, 1, 0))
                    }
                  />
                </TradeInputRow>

                <TradeInputRow label="Take Profit">
                  <TradeTextInput
                    editable={submitSide === null}
                    keyboardType="decimal-pad"
                    onChangeText={(value) => setField('takeProfit', value)}
                    placeholder="Not set"
                    value={ticket.takeProfit}
                  />
                </TradeInputRow>

                <TradeInputRow label="Stop Loss">
                  <TradeTextInput
                    editable={submitSide === null}
                    keyboardType="decimal-pad"
                    onChangeText={(value) => setField('stopLoss', value)}
                    placeholder="Not set"
                    value={ticket.stopLoss}
                  />
                </TradeInputRow>

                <TradeInputRow label="Slippage (%)">
                  <TradeTextInput
                    editable={submitSide === null}
                    keyboardType="decimal-pad"
                    onChangeText={(value) => setField('slippage', value)}
                    placeholder="0.5"
                    value={ticket.slippage}
                  />
                </TradeInputRow>
              </View>

              <View className="mt-4 rounded-[16px] bg-[#222524] px-4 py-4">
                <SummaryRow label="Margin Required" value={formatCurrency(marginRequired)} />
                <SummaryRow
                  label="Free Margin"
                  tone={(estimatedFreeMargin ?? 0) >= 0 ? 'up' : 'down'}
                  value={formatCurrency(estimatedFreeMargin)}
                />
                <SummaryRow label="Reserved Margin" value={formatCurrency(reservedMargin)} />
                <SummaryRow
                  label="Leverage"
                  value={leverageIsValid ? `${leverageNumber}x` : '--'}
                />
              </View>

              <View className="mt-4 flex-row gap-3">
                <PressableScaleMotion
                  accessibilityRole="button"
                  className="h-14 flex-1 items-center justify-center rounded-[18px] bg-[#EF233C]"
                  disabled={submitSide !== null}
                  onPress={() => {
                    void submitOrder('sell');
                  }}
                >
                  <Text className="text-[16px] font-black text-white">
                    {submitSide === 'sell' ? 'Selling...' : 'Sell'}
                  </Text>
                  <Text className="mt-1 text-[11px] font-black text-white">
                    {formatCurrency(market.bid, priceDigits)}
                  </Text>
                </PressableScaleMotion>
                <PressableScaleMotion
                  accessibilityRole="button"
                  className="h-14 flex-1 items-center justify-center rounded-[18px] bg-[#009B72]"
                  disabled={submitSide !== null}
                  onPress={() => {
                    void submitOrder('buy');
                  }}
                >
                  <Text className="text-[16px] font-black text-white">
                    {submitSide === 'buy' ? 'Buying...' : 'Buy'}
                  </Text>
                  <Text className="mt-1 text-[11px] font-black text-white">
                    {formatCurrency(market.ask, priceDigits)}
                  </Text>
                </PressableScaleMotion>
              </View>
            </View>
          </View>
        </TradeEntryScroll>
        <TradeKeyboardToolbar />
      </View>
    </DashboardTabFrame>
  );
}

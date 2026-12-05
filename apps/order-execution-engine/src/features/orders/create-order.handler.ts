import type {
  CreateOrderCommand,
  EngineResponse,
  OpenOrder,
  TradingUser,
} from '@repo/shared-contracts';
import { api, getTradingDatabase } from '@repo/trading-database';
import {
  marketSymbolMapper,
  orderCalculator,
  priceNormalizer,
  tradeInputValidator,
} from '@repo/trading-domain';
import { DEFAULTS, ENGINE_CONFIG } from '@repo/utils';

import { prices } from '../engine-state/live-execution-prices.js';
import { openOrders } from '../engine-state/open-and-closed-orders.js';
import { users } from '../engine-state/trading-users.js';

const reply = (command: CreateOrderCommand, message: Record<string, unknown>): EngineResponse => {
  const requestId = command.requestId || command.correlationId;
  return {
    function: 'createOrder',
    message: JSON.stringify(message),
    requestId,
    correlationId: requestId,
  };
};

const failure = (command: CreateOrderCommand, error: string): EngineResponse =>
  reply(command, { error, success: false });

const isProvided = (value: unknown): boolean =>
  value !== undefined && value !== null && value !== '';

/** Validates the order against a fresh engine quote, atomically reserves margin and persists the position, then adds it to memory. */
export const handleCreateOrderCommand = async (
  command: CreateOrderCommand,
): Promise<EngineResponse> => {
  try {
    if (!users.some((user: TradingUser) => user.userId === command.userId)) {
      console.error('User not found:', command.userId);
      return failure(command, 'User not found');
    }

    const symbol = marketSymbolMapper.toSupportedSymbol(command.symbol);
    if (!symbol) {
      return failure(command, `Unsupported symbol: ${command.symbol}`);
    }

    const bidValue = tradeInputValidator.parsePositiveNumber(command.bid);
    const askValue = tradeInputValidator.parsePositiveNumber(command.ask);
    if (bidValue === null || askValue === null) {
      return failure(command, 'Bid and ask must be positive numbers');
    }
    if (askValue < bidValue) {
      return failure(command, 'Ask price must be greater than or equal to bid price');
    }

    const orderType = tradeInputValidator.parseOrderSide(command.type);
    if (!orderType) {
      console.error(`Invalid order type: ${command.type}`);
      return failure(command, `Invalid order type: ${command.type}. Must be 'buy' or 'sell'`);
    }

    const quantity = tradeInputValidator.parsePositiveNumber(command.quantity);
    if (quantity === null) {
      console.error(`Invalid quantity: ${command.quantity}`);
      return failure(command, `Invalid quantity: ${command.quantity}`);
    }

    const leverage = tradeInputValidator.parsePositiveInteger(command.leverage);
    if (leverage === null) {
      console.error(`Invalid leverage: ${command.leverage}`);
      return failure(command, 'Leverage must be a positive whole number');
    }

    const takeProfit = tradeInputValidator.parseOptionalPositiveNumber(command.takeProfit);
    const stopLoss = tradeInputValidator.parseOptionalPositiveNumber(command.stopLoss);
    const slippage = tradeInputValidator.parseOptionalNonNegativeNumber(command.slippage);

    if (
      (isProvided(command.takeProfit) && takeProfit === undefined) ||
      (isProvided(command.stopLoss) && stopLoss === undefined)
    ) {
      return failure(command, 'Take profit and stop loss must be positive numbers');
    }
    if (isProvided(command.slippage) && slippage === undefined) {
      return failure(command, 'Slippage must be zero or a positive number');
    }

    // The client's bid/ask is only the quote the user saw. Execution uses the
    // engine's own live market price; the quote just bounds slippage.
    const livePrice = priceNormalizer.findPriceForSymbol(prices, symbol);
    if (
      !livePrice ||
      !priceNormalizer.isFresh(livePrice, Date.now(), ENGINE_CONFIG.MAX_PRICE_AGE_MS)
    ) {
      console.error('No fresh market price for order', { userId: command.userId, symbol });
      return failure(command, 'Market price unavailable. Please try again in a moment.');
    }

    const executionPrice = priceNormalizer.getEntryPrice(orderType, livePrice);
    const quotedPrice = priceNormalizer.getEntryPrice(orderType, { bidValue, askValue });
    const slippageTolerance = slippage ?? DEFAULTS.SLIPPAGE_PERCENT;
    if (
      !priceNormalizer.isWithinSlippage(orderType, quotedPrice, executionPrice, slippageTolerance)
    ) {
      return failure(
        command,
        `Price moved beyond your ${slippageTolerance}% slippage tolerance. Quoted $${quotedPrice.toFixed(2)}, market $${executionPrice.toFixed(2)}.`,
      );
    }

    const invalidTakeProfit =
      takeProfit !== undefined &&
      (orderType === 'buy' ? takeProfit <= executionPrice : takeProfit >= executionPrice);
    const invalidStopLoss =
      stopLoss !== undefined &&
      (orderType === 'buy' ? stopLoss >= executionPrice : stopLoss <= executionPrice);
    if (invalidTakeProfit || invalidStopLoss) {
      const expectedDirection =
        orderType === 'buy'
          ? 'For buy orders, take profit must be above the open price and stop loss must be below it.'
          : 'For sell orders, take profit must be below the open price and stop loss must be above it.';
      return failure(
        command,
        `${expectedDirection} Current execution price: $${executionPrice.toFixed(2)}`,
      );
    }

    const margin = orderCalculator.getMargin(quantity, executionPrice, leverage);
    const order: OpenOrder = {
      userId: command.userId,
      orderId: crypto.randomUUID(),
      symbol,
      type: orderType,
      quantity,
      leverage,
      openPrice: executionPrice,
      openTime: new Date(),
      ...(takeProfit === undefined ? {} : { takeProfit }),
      ...(stopLoss === undefined ? {} : { stopLoss }),
      ...(slippage === undefined ? {} : { stippage: slippage }),
    };

    // Margin reservation + position record in one Convex transaction. One
    // retry with the same orderId covers a lost response: openPosition is
    // idempotent on orderId, so a committed first attempt is not debited twice
    // and the position still reaches engine memory.
    const reserve = () =>
      getTradingDatabase().mutation(api.engine.openPosition, {
        margin,
        position: {
          orderId: order.orderId,
          userId: order.userId,
          symbol: order.symbol,
          type: order.type,
          quantity: order.quantity,
          leverage: order.leverage,
          openPrice: order.openPrice,
          openTime: order.openTime.getTime(),
          ...(takeProfit === undefined ? {} : { takeProfit }),
          ...(stopLoss === undefined ? {} : { stopLoss }),
          ...(slippage === undefined ? {} : { stippage: slippage }),
        },
      });
    let reservation;
    try {
      reservation = await reserve().catch((firstError: unknown) => {
        console.error(
          'openPosition failed, retrying once:',
          { orderId: order.orderId, userId: order.userId },
          firstError,
        );
        return reserve();
      });
    } catch (dbError) {
      console.error('Error reserving margin in database:', dbError);
      return failure(command, 'Failed to update balance in database');
    }

    if (!reservation.ok) {
      if (reservation.reason === 'user_not_found') {
        console.error('User not found in database:', command.userId);
        return failure(command, 'User not found in database');
      }
      console.error(`Insufficient balance. Required: ${margin}, Available: ${reservation.balance}`);
      return failure(
        command,
        `Insufficient balance. Required: $${margin.toFixed(2)}, Available: $${reservation.balance.toFixed(2)}`,
      );
    }

    openOrders.push(order);
    const inMemoryUser = users.find((user: TradingUser) => user.userId === command.userId);
    if (inMemoryUser) {
      inMemoryUser.balance = reservation.balance;
    }

    return reply(command, {
      success: true,
      orderId: order.orderId,
      userId: command.userId,
      message: 'Order created successfully',
    });
  } catch (error: unknown) {
    // Internal details stay in the log; the client gets a generic message.
    console.error('Error in handleCreateOrderCommand:', error);
    return failure(command, 'Failed to create order');
  }
};

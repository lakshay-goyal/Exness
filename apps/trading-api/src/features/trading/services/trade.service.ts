import type {
  CreateOrderInput,
  GetOrdersQueryInput,
} from '@repo/runtime-validation/schemas/trading.schemas';
import { api, getTradingDatabase } from '@repo/trading-database';
import type { Request } from 'express';

import {
  EngineTimeoutError,
  getTradingEngineRpcClient,
} from '../../../infrastructure/engine/trading-engine-rpc-client.js';
import { parseStreamMessage } from '../../../shared/streams/stream-message.js';

const responseMessage = (value: unknown, fallback: string): string =>
  typeof value === 'string' && value ? value : fallback;

// Engine create-order failures that are the server's fault rather than the
// order's; everything else the engine rejects (validation, slippage, margin)
// is a client error.
const ENGINE_INTERNAL_FAILURES = new Set([
  'Failed to update balance in database',
  'Failed to update balance',
  'Failed to create order',
  'Failed to close order',
  'User not found in database',
]);

/** Classifies an engine order rejection so the controller can pick the HTTP status. */
const classifyEngineFailure = (error: string): 'unavailable' | 'internal' | 'rejected' => {
  if (error.startsWith('Market price unavailable')) return 'unavailable';
  if (ENGINE_INTERNAL_FAILURES.has(error)) return 'internal';
  return 'rejected';
};

class TradeService {
  // `input` was parsed by validateBody(CreateOrderSchema) on the route.
  async createOrder(req: Request, userId: string, input: CreateOrderInput) {
    const orderPayload = {
      function: 'createOrder',
      userId,
      ...input,
    };

    try {
      const { response: result } = await getTradingEngineRpcClient(req).request(orderPayload);

      if (result.function !== 'createOrder') {
        return {
          ok: false as const,
          reason: 'internal' as const,
          error: 'Unexpected response from Engine',
          message: 'Failed to create order',
        };
      }

      const orderResult = parseStreamMessage<Record<string, unknown>>(result.message, {});

      if (orderResult.error || !orderResult.success) {
        const error = responseMessage(orderResult.error, 'Failed to create order');
        return {
          ok: false as const,
          reason: classifyEngineFailure(error),
          error,
          message: error,
        };
      }

      return {
        ok: true as const,
        data: {
          message: responseMessage(orderResult.message, 'Order created successfully'),
          orderId: orderResult.orderId,
        },
      };
    } catch (error) {
      console.error('Error in create order:', error);

      // The engine may still commit the order after the API stops waiting, so
      // the outcome is unknown, not cancelled.
      if (error instanceof EngineTimeoutError) {
        return {
          ok: false as const,
          reason: 'timeout' as const,
          error:
            'Order status unknown: the request timed out. Check your open orders before trying again.',
          message:
            'Order status unknown: the request timed out. Check your open orders before trying again.',
          timeout: true,
        };
      }

      return {
        ok: false as const,
        reason: 'internal' as const,
        error: 'Failed to read response from Engine',
        message: 'Failed to create order',
      };
    }
  }

  async getOpenOrders(req: Request, userId: string) {
    try {
      const { response } = await getTradingEngineRpcClient(req).request({
        function: 'getOpenOrder',
        userId,
      });

      if (response.function === 'getOpenOrder') {
        return { ok: true as const, data: { message: response.message } };
      }

      console.warn('Unexpected response structure for open orders:', response);
      return { ok: true as const, data: { message: JSON.stringify([]) } };
    } catch (error) {
      console.error('Error fetching open orders from Engine:', error);
      return {
        ok: false as const,
        error: 'Failed to fetch open orders',
        message: JSON.stringify([]),
      };
    }
  }

  async closeOrder(req: Request, userId: string, orderId: string) {
    if (!orderId) {
      return {
        ok: false as const,
        reason: 'rejected' as const,
        error: 'Missing required parameters: orderId',
      };
    }

    try {
      const { response } = await getTradingEngineRpcClient(req).request({
        function: 'createCloseOrder',
        orderId,
        userId,
      });

      if (response.function !== 'createCloseOrder') {
        return { ok: false as const, reason: 'internal' as const, error: 'Failed to close order' };
      }

      const orderData = parseStreamMessage<Record<string, unknown>>(response.message, {});

      if (orderData.error) {
        const error = responseMessage(orderData.error, 'Failed to close order');
        return {
          ok: false as const,
          reason: classifyEngineFailure(error),
          error,
          message: error,
        };
      }

      if (orderData.orderId !== orderId) {
        console.warn('Warning: Order ID mismatch during close order.');
        return { ok: false as const, reason: 'internal' as const, error: 'Order ID mismatch' };
      }

      return {
        ok: true as const,
        data: {
          message: 'Order closed successfully',
          order: orderData,
        },
      };
    } catch (error) {
      console.error('Error in close order:', error);
      return {
        ok: false as const,
        reason: 'internal' as const,
        error: 'Failed to close order',
        message: 'Internal server error',
      };
    }
  }

  // Without a limit the database returns its maximum page (newest first).
  async getCloseOrders(_req: Request, userId: string, page: GetOrdersQueryInput = {}) {
    try {
      const closeOrders = await getTradingDatabase().query(api.orders.listClosedByUser, {
        userId,
        ...(page.limit === undefined ? {} : { limit: page.limit }),
        ...(page.offset === undefined ? {} : { offset: page.offset }),
      });

      const formattedCloseOrders = closeOrders.map((order) => ({
        orderId: order.orderId,
        symbol: order.symbol,
        type: order.type,
        quantity: order.quantity,
        leverage: order.leverage,
        openPrice: order.openPrice,
        closePrice: order.closePrice,
        openTime: new Date(order.openTime).toISOString(),
        closeTime: new Date(order.closeTime).toISOString(),
        profitLoss: order.profitLoss,
        takeProfit: order.takeProfit,
        stopLoss: order.stopLoss,
        stippage: order.stippage,
        closeReason: order.closeReason,
        status: 'closed' as const,
      }));

      return {
        ok: true as const,
        data: { message: formattedCloseOrders },
      };
    } catch (error) {
      console.error('Error fetching closed orders from database:', error);
      return {
        ok: false as const,
        error: 'Failed to fetch close orders',
        message: [],
      };
    }
  }
}

export const tradeService = new TradeService();

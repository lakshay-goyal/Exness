import type { CreateOrderInput } from '@repo/runtime-validation/schemas/trading.schemas';
import { api, getTradingDatabase } from '@repo/trading-database';
import type { Request } from 'express';

import {
  EngineTimeoutError,
  getTradingEngineRpcClient,
} from '../../../infrastructure/engine/trading-engine-rpc-client.js';
import { parseStreamMessage } from '../../../shared/streams/stream-message.js';

const responseMessage = (value: unknown, fallback: string): string =>
  typeof value === 'string' && value ? value : fallback;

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
          error: 'Unexpected response from Engine',
          message: 'Failed to create order',
        };
      }

      const orderResult = parseStreamMessage<Record<string, unknown>>(result.message, {});

      if (orderResult.error || !orderResult.success) {
        return {
          ok: false as const,
          error: responseMessage(orderResult.error, 'Failed to create order'),
          message: responseMessage(orderResult.error, 'Failed to create order'),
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

      if (error instanceof EngineTimeoutError) {
        return {
          ok: false as const,
          error: 'Request timeout: Order creation took too long',
          message: 'Order creation request timed out. The order may have been cancelled.',
          timeout: true,
        };
      }

      return {
        ok: false as const,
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
        return { ok: false as const, error: 'Failed to close order' };
      }

      const orderData = parseStreamMessage<Record<string, unknown>>(response.message, {});

      if (orderData.error) {
        return {
          ok: false as const,
          error: responseMessage(orderData.error, 'Failed to close order'),
          message: responseMessage(orderData.error, 'Failed to close order'),
        };
      }

      if (orderData.orderId !== orderId) {
        console.warn('Warning: Order ID mismatch during close order.');
        return { ok: false as const, error: 'Order ID mismatch' };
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
        error: 'Failed to close order',
        message: 'Internal server error',
      };
    }
  }

  async getCloseOrders(_req: Request, userId: string) {
    try {
      const closeOrders = await getTradingDatabase().query(api.orders.listClosedByUser, { userId });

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

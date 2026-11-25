import type { Request } from 'express';
import { api, getDb } from '@repo/db';
import { EngineTimeoutError, getEngineClient } from '../../../infrastructure/engine/engine-client.js';
import { parseStreamMessage } from '../../../shared/streams/stream-message.js';
import { tradeInputService } from './trade-input.service.js';

class TradeService {
  async createOrder(req: Request, userId: string, body: Record<string, unknown>) {
    const validatedInput = tradeInputService.validateCreateOrder(body);

    if (!validatedInput.ok) {
      return { ok: false as const, error: validatedInput.error };
    }

    const orderPayload = {
      function: 'createOrder',
      userId,
      ...validatedInput.value,
    };

    try {
      const { response: result } = await getEngineClient(req).request(orderPayload);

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
          error: String(orderResult.error || 'Failed to create order'),
          message: String(orderResult.error || 'Failed to create order'),
        };
      }

      return {
        ok: true as const,
        data: {
          message: String(orderResult.message || 'Order created successfully'),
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
      const { response } = await getEngineClient(req).request({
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
      const { response } = await getEngineClient(req).request({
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
          error: String(orderData.error),
          message: String(orderData.error),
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
      const closeOrders = await getDb().query(api.orders.listClosedByUser, { userId });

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

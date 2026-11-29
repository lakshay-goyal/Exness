import { asyncHandler } from '@repo/runtime-validation/error-handler';
import type {
  CloseOrderInput,
  CreateOrderInput,
} from '@repo/runtime-validation/schemas/trading.schemas';
import type { Request, Response } from 'express';

import ResponseWriter from '../../../http/api-response-writer.js';
import HttpRequestReader from '../../../http/http-request-reader.js';
import { tradeService } from '../services/trade.service.js';

class TradeController {
  hello = (_req: Request, res: Response) => {
    ResponseWriter.success(res, 'Hello Trade');
  };

  createOrder = asyncHandler(async (req: Request, res: Response) => {
    const userId = HttpRequestReader.getAuthenticatedUser(req)?.id;

    if (!userId) {
      console.error('Error: Unauthorized - userId not found for create order.');
      return ResponseWriter.unauthorized(res, 'Unauthorized');
    }

    // Validation middleware ensures req.body is valid CreateOrderInput
    const result = await tradeService.createOrder(req, userId, req.body as CreateOrderInput);

    if (!result.ok) {
      if ('timeout' in result && result.timeout) {
        return ResponseWriter.error(res, 408, result.error);
      }
      if (
        result.error.includes('Missing required') ||
        result.error.includes('Failed to create order') ||
        result.error.includes('Order')
      ) {
        return ResponseWriter.badRequest(res, result.error);
      }
      if (result.error.includes('Unexpected response')) {
        return ResponseWriter.internalServerError(res, result.error);
      }
      return ResponseWriter.badRequest(res, result.error);
    }

    return ResponseWriter.success(res, result.data);
  });

  getOpenOrders = asyncHandler(async (req: Request, res: Response) => {
    const userId = HttpRequestReader.getAuthenticatedUser(req)?.id;

    if (!userId) {
      console.error('Error: Unauthorized - userId not found for get open orders.');
      return ResponseWriter.unauthorized(res, 'Unauthorized');
    }

    const result = await tradeService.getOpenOrders(req, userId);

    if (!result.ok) {
      return ResponseWriter.internalServerError(res, result.error);
    }

    return ResponseWriter.success(res, result.data);
  });

  closeOrder = asyncHandler(async (req: Request, res: Response) => {
    const userId = HttpRequestReader.getAuthenticatedUser(req)?.id;

    if (!userId) {
      console.error('Error: Unauthorized - userId not found for close order.');
      return ResponseWriter.unauthorized(res, 'Unauthorized');
    }

    // Validation middleware ensures req.body.orderId exists and is valid
    const { orderId } = req.body as CloseOrderInput;

    const result = await tradeService.closeOrder(req, userId, orderId);

    if (!result.ok) {
      if (result.error === 'Failed to close order') {
        return ResponseWriter.internalServerError(res, result.error);
      }
      return ResponseWriter.badRequest(res, result.error);
    }

    return ResponseWriter.success(res, result.data);
  });

  getCloseOrders = asyncHandler(async (req: Request, res: Response) => {
    const userId = HttpRequestReader.getAuthenticatedUser(req)?.id;

    if (!userId) {
      console.error('Error: Unauthorized - userId not found for get close orders.');
      return ResponseWriter.unauthorized(res, 'Unauthorized');
    }

    const result = await tradeService.getCloseOrders(req, userId);

    if (!result.ok) {
      return ResponseWriter.internalServerError(res, result.error);
    }

    return ResponseWriter.success(res, result.data);
  });
}

export const tradeController = new TradeController();

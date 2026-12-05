import { asyncHandler } from '@repo/runtime-validation/error-handler';
import type {
  CloseOrderInput,
  CreateOrderInput,
  GetOrdersQueryInput,
} from '@repo/runtime-validation/schemas/trading.schemas';
import { HTTP_STATUS } from '@repo/utils/constants';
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
      switch (result.reason) {
        case 'timeout':
          return ResponseWriter.error(res, HTTP_STATUS.REQUEST_TIMEOUT, result.error);
        case 'unavailable':
          return ResponseWriter.error(res, HTTP_STATUS.SERVICE_UNAVAILABLE, result.error);
        case 'internal':
          return ResponseWriter.internalServerError(res, result.message);
        case 'rejected':
          return ResponseWriter.badRequest(res, result.error);
      }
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
      switch (result.reason) {
        case 'unavailable':
          return ResponseWriter.error(res, HTTP_STATUS.SERVICE_UNAVAILABLE, result.error);
        case 'internal':
          return ResponseWriter.internalServerError(res, result.error);
        case 'rejected':
          return ResponseWriter.badRequest(res, result.error);
      }
    }

    return ResponseWriter.success(res, result.data);
  });

  getCloseOrders = asyncHandler(async (req: Request, res: Response) => {
    const userId = HttpRequestReader.getAuthenticatedUser(req)?.id;

    if (!userId) {
      console.error('Error: Unauthorized - userId not found for get close orders.');
      return ResponseWriter.unauthorized(res, 'Unauthorized');
    }

    // validateQuery(GetOrdersQuerySchema) replaced req.query with the parsed limit/offset.
    const page = req.query as GetOrdersQueryInput;
    const result = await tradeService.getCloseOrders(req, userId, page);

    if (!result.ok) {
      return ResponseWriter.internalServerError(res, result.error);
    }

    return ResponseWriter.success(res, result.data);
  });
}

export const tradeController = new TradeController();

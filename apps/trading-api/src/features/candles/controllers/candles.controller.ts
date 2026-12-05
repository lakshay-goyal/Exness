import { asyncHandler } from '@repo/runtime-validation/error-handler';
import type {
  GetCandlesQueryInput,
  RefreshAggregatesInput,
} from '@repo/runtime-validation/schemas/candles.schemas';
import type { Request, Response } from 'express';

import ResponseWriter from '../../../http/api-response-writer.js';
import { historicalCandlesService } from '../services/historical-candles.service.js';

class CandlesController {
  getCandles = asyncHandler(async (req: Request, res: Response) => {
    // validateQuery(GetCandlesQuerySchema) replaced req.query with the parsed value
    const { symbol, interval, limit, startTime, endTime } =
      req.query as unknown as GetCandlesQueryInput;

    const result = await historicalCandlesService.getCandles(symbol, interval, {
      limit,
      startTime,
      endTime,
    });

    if (!result.ok) {
      return ResponseWriter.badRequest(res, result.error);
    }

    return ResponseWriter.success(res, result.data);
  });

  getDiagnostics = asyncHandler(async (_req: Request, res: Response) => {
    const data = await historicalCandlesService.getDiagnostics();
    return ResponseWriter.success(res, data);
  });

  refreshAggregates = asyncHandler(async (req: Request, res: Response) => {
    // validateBody(RefreshAggregatesSchema) replaced req.body (defaults to {} when absent)
    const { symbol, interval, force } = req.body as RefreshAggregatesInput;

    const data = await historicalCandlesService.refreshAggregates(symbol, interval, force);
    return ResponseWriter.success(res, data);
  });
}

export const candlesController = new CandlesController();

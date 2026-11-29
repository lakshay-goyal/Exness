import type { Request, Response } from 'express';
import ResponseWriter from '../../../utils/response-writer.js';
import { candlesService } from '../services/candles.service.js';
import { asyncHandler } from '../../../validation/error-handler.js';
import type {
  GetCandlesQueryInput,
  RefreshAggregatesInput,
} from '../../../validation/schemas/candles.schemas.js';

class CandlesController {
  getCandles = asyncHandler(async (req: Request, res: Response) => {
    // validateQuery(GetCandlesQuerySchema) replaced req.query with the parsed value
    const { symbol, interval } = req.query as unknown as GetCandlesQueryInput;

    const result = await candlesService.getCandles(symbol, interval);

    if (!result.ok) {
      return ResponseWriter.badRequest(res, result.error);
    }

    return ResponseWriter.success(res, result.data);
  });

  getDiagnostics = asyncHandler(async (_req: Request, res: Response) => {
    const data = await candlesService.getDiagnostics();
    return ResponseWriter.success(res, data);
  });

  refreshAggregates = asyncHandler(async (req: Request, res: Response) => {
    // validateBody(RefreshAggregatesSchema) replaced req.body (defaults to {} when absent)
    const { symbol, interval, force } = req.body as RefreshAggregatesInput;

    const data = await candlesService.refreshAggregates(symbol, interval, force);
    return ResponseWriter.success(res, data);
  });
}

export const candlesController = new CandlesController();

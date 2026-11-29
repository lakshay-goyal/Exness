import { asyncHandler } from '@repo/runtime-validation/error-handler';
import type { Request, Response } from 'express';

import ResponseWriter from '../../../http/api-response-writer.js';
import HttpRequestReader from '../../../http/http-request-reader.js';
import { balanceService } from '../services/balance.service.js';

class BalanceController {
  getBalance = asyncHandler(async (req: Request, res: Response) => {
    const userId = HttpRequestReader.getAuthenticatedUser(req)?.id;

    if (!userId) {
      return ResponseWriter.unauthorized(res, 'Unauthorized');
    }

    const result = await balanceService.getBalance(userId);

    if (!result.ok) {
      return ResponseWriter.notFound(res, result.error);
    }

    return ResponseWriter.success(res, result.data);
  });
}

export const balanceController = new BalanceController();

import { validateBody, validateQuery } from '@repo/validation/middleware';
import {
  GetCandlesQuerySchema,
  RefreshAggregatesSchema,
} from '@repo/validation/schemas/candles.schemas';
import { Router } from 'express';

import { candlesController } from '../features/candles/controllers/candles.controller.js';

const candleRouter = Router();

candleRouter.get('/', validateQuery(GetCandlesQuerySchema), candlesController.getCandles);

candleRouter.get('/diagnostics', candlesController.getDiagnostics);

candleRouter.post(
  '/refresh',
  validateBody(RefreshAggregatesSchema),
  candlesController.refreshAggregates,
);

export default candleRouter;

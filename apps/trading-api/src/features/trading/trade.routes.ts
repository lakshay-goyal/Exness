import { validateBody, validateQuery } from '@repo/runtime-validation/middleware';
import {
  CloseOrderSchema,
  CreateOrderSchema,
  GetOrdersQuerySchema,
} from '@repo/runtime-validation/schemas/trading.schemas';
import express from 'express';

import { authMiddleware } from '../../middleware/require-authenticated-user.js';
import { tradeController } from './controllers/trade.controller.js';

const tradeRouter = express.Router();

tradeRouter.get('/', tradeController.hello);

tradeRouter.post(
  '/create',
  authMiddleware,
  validateBody(CreateOrderSchema),
  tradeController.createOrder,
);

tradeRouter.get(
  '/open',
  authMiddleware,
  validateQuery(GetOrdersQuerySchema),
  tradeController.getOpenOrders,
);

tradeRouter.post(
  '/close',
  authMiddleware,
  validateBody(CloseOrderSchema),
  tradeController.closeOrder,
);

tradeRouter.get(
  '/close',
  authMiddleware,
  validateQuery(GetOrdersQuerySchema),
  tradeController.getCloseOrders,
);

export default tradeRouter;

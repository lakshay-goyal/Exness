import express from 'express';

import { balanceController } from '../features/balance/controllers/balance.controller.js';
import { authMiddleware } from '../middleware/require-authenticated-user.js';

const balanceRouter = express.Router();

balanceRouter.get('/', authMiddleware, balanceController.getBalance);

export default balanceRouter;

import express from 'express';

import { authMiddleware } from '../../middleware/require-authenticated-user.js';
import { balanceController } from './controllers/balance.controller.js';

const balanceRouter = express.Router();

balanceRouter.get('/', authMiddleware, balanceController.getBalance);

export default balanceRouter;

import express from 'express';

import { assetsController } from './controllers/assets.controller.js';

const assetRouter = express.Router();

assetRouter.get('/', assetsController.getSupportedAssets);

export default assetRouter;

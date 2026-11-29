import type { Request, Response } from 'express';

import ResponseWriter from '../../../http/api-response-writer.js';
import { supportedTradingAssetsService } from '../services/supported-trading-assets.service.js';

class AssetsController {
  getSupportedAssets = (_req: Request, res: Response) => {
    const assets = supportedTradingAssetsService.getSupportedAssets();
    return ResponseWriter.success(res, assets);
  };
}

export const assetsController = new AssetsController();

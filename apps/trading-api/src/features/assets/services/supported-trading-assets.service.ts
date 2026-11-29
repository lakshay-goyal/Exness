import { SUPPORTED_ASSETS } from '@repo/utils';

class SupportedTradingAssetsService {
  getSupportedAssets() {
    return SUPPORTED_ASSETS;
  }
}

export const supportedTradingAssetsService = new SupportedTradingAssetsService();

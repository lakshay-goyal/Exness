import type { Request } from 'express';

import { getTradingEngineRpcClient } from '../../../infrastructure/engine/trading-engine-rpc-client.js';

class EngineUserService {
  async ensureEngineUser(req: Request, userId: string, userEmail: string) {
    const { response } = await getTradingEngineRpcClient(req).request({
      function: 'createUser',
      userId,
      userEmail,
    });

    return response;
  }
}

export const engineUserService = new EngineUserService();

import type { Request } from 'express';

import { getEngineClient } from '../../../infrastructure/engine/engine-client.js';

class EngineUserService {
  async ensureEngineUser(req: Request, userId: string, userEmail: string) {
    const { response } = await getEngineClient(req).request({
      function: 'createUser',
      userId,
      userEmail,
    });

    return response;
  }
}

export const engineUserService = new EngineUserService();

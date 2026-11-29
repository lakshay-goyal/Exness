import { DEFAULTS } from '@repo/platform-config';
import type { CreateUserCommand, EngineResponse } from '@repo/shared-contracts';

import { publishPersistenceEvent } from '../../infrastructure/trade-persistence-event-publisher.js';
import { closeOrders, openOrders } from '../engine-state/open-and-closed-orders.js';
import { users } from '../engine-state/trading-users.js';

/** Creates or reconciles the engine trading user and publishes an idempotent account persistence event. */
export const handleRegisterTradingUserCommand = async (
  command: CreateUserCommand,
): Promise<EngineResponse> => {
  const user = users.find((u) => u.userId === command.userId || u.userEmail === command.userEmail);

  if (!user) {
    users.push({
      userId: command.userId,
      userEmail: command.userEmail,
      balance: DEFAULTS.INITIAL_USER_BALANCE,
    });
  } else {
    if (user.userId !== command.userId) {
      const previousUserId = user.userId;
      user.userId = command.userId;
      openOrders.forEach((order) => {
        if (order.userId === previousUserId) order.userId = command.userId;
      });
      closeOrders.forEach((order) => {
        if (order.userId === previousUserId) order.userId = command.userId;
      });
    }
    if (user.userEmail !== command.userEmail) {
      user.userEmail = command.userEmail;
    }
  }

  await publishPersistenceEvent({
    function: 'createUser',
    message: { userId: command.userId, userEmail: command.userEmail },
  });

  const requestId = command.requestId || command.correlationId;
  return {
    function: 'createUser',
    message: command.userId,
    requestId,
    correlationId: requestId,
  };
};

import { DEFAULTS } from '@repo/config';
import type { CreateUserCommand, EngineResponse } from '@repo/types';

import { publishPersistenceEvent } from '../../infrastructure/persistence-events.js';
import { closeOrders, openOrders } from '../state/orders.js';
import { users } from '../state/users.js';

export const createUserFunction = async (command: CreateUserCommand): Promise<EngineResponse> => {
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

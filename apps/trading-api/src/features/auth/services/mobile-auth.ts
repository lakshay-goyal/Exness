import { PINSchema } from '@repo/runtime-validation/schemas/common.schemas';
import { api, getTradingDatabase } from '@repo/trading-database';
import { TOKEN_TTL, TOKEN_TYPES } from '@repo/utils';
import { config } from '@repo/utils/env';
import { fromNodeHeaders } from 'better-auth/node';
import { createHmac } from 'crypto';
import type { Request } from 'express';
import jwt from 'jsonwebtoken';

import { auth } from './better-auth.js';
import { verifyRefreshTokenPayload } from './jwt-payload.js';
import { ensureTradingUser } from './trading-user.js';

export async function getMobileAuthUser(req: Request) {
  const session = await auth.api.getSession({
    headers: fromNodeHeaders(req.headers),
  });

  if (!session?.user.id || !session.user.email) {
    return null;
  }

  const authUser = await getTradingDatabase().query(api.authUsers.getById, { id: session.user.id });

  if (!authUser) {
    return null;
  }

  const tradingUser = await ensureTradingUser(session.user.id, session.user.email);

  return {
    authUser,
    sessionUser: session.user,
    tradingUser,
  };
}

export function createLegacyJwt(user: { id: string; email: string }) {
  return jwt.sign(
    {
      userId: user.id,
      email: user.email,
      type: TOKEN_TYPES.ACCESS,
    },
    config.JWT_SECRET,
    {
      expiresIn: TOKEN_TTL.ACCESS,
    },
  );
}

export function createLoginLinkToken(user: { id: string; email: string }) {
  return jwt.sign(
    {
      userId: user.id,
      email: user.email,
      type: TOKEN_TYPES.LOGIN_LINK,
    },
    config.JWT_SECRET,
    {
      expiresIn: TOKEN_TTL.LOGIN_LINK,
    },
  );
}

export function createMobileRefreshToken(user: { id: string; email: string }) {
  return jwt.sign(
    {
      userId: user.id,
      email: user.email,
      type: TOKEN_TYPES.REFRESH,
    },
    config.JWT_SECRET,
    {
      expiresIn: TOKEN_TTL.REFRESH,
    },
  );
}

export function verifyMobileRefreshToken(token: string) {
  const payload = verifyRefreshTokenPayload(token);
  if (!payload) {
    return null;
  }

  return {
    id: payload.userId,
    email: payload.email,
  };
}

export function hashMobilePin(pin: string) {
  return createHmac('sha256', config.JWT_SECRET).update(`mobile-pin:${pin}`).digest('hex');
}

export function isValidPin(pin: unknown) {
  return PINSchema.safeParse(pin).success;
}

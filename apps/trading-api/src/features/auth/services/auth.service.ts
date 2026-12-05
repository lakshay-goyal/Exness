import { sendEmailVerificationLink } from '@repo/email-notifications';
import { api, getTradingDatabase } from '@repo/trading-database';
import { ACCESS_TOKEN_ERRORS } from '@repo/utils/constants';
import { config } from '@repo/utils/env';
import type { Request } from 'express';
import { v4 as uuidv4 } from 'uuid';

import { engineUserService } from './engine-user.service.js';
import { decodeAccessToken, verifyLoginLinkTokenPayload } from './jwt-payload.js';
import {
  createLegacyJwt,
  createLoginLinkToken,
  createMobileRefreshToken,
  getMobileAuthUser,
  hashMobilePin,
  isValidPin,
  verifyMobileRefreshToken,
} from './mobile-auth.js';
import { ensureTradingUser } from './trading-user.js';

const jwtSecret = config.JWT_SECRET;

class AuthService {
  async getTradingUserForEmail(email: string) {
    const existingTradingUser = await getTradingDatabase().query(api.users.getByEmail, { email });

    if (existingTradingUser) {
      return existingTradingUser;
    }

    const authUser = await getTradingDatabase().query(api.authUsers.getByEmail, { email });

    if (authUser) {
      return ensureTradingUser(authUser.id, authUser.email);
    }

    return null;
  }

  async ensureEngineUser(req: Request, userId: string, userEmail: string) {
    return engineUserService.ensureEngineUser(req, userId, userEmail);
  }

  async getMobileSessionToken(req: Request) {
    const mobileUser = await getMobileAuthUser(req);

    if (!mobileUser) {
      return { ok: false as const, error: 'No active auth session' };
    }

    const token = createLegacyJwt({
      id: mobileUser.tradingUser.userID,
      email: mobileUser.tradingUser.email,
    });
    const refreshToken = createMobileRefreshToken({
      id: mobileUser.tradingUser.userID,
      email: mobileUser.tradingUser.email,
    });

    try {
      await this.ensureEngineUser(req, mobileUser.tradingUser.userID, mobileUser.tradingUser.email);
    } catch (error) {
      console.error('Failed to ensure mobile user in Engine:', error);
    }

    return {
      ok: true as const,
      data: {
        token,
        accessToken: token,
        refreshToken,
        accessTokenExpiresIn: 60 * 60 * 24 * 7,
        refreshTokenExpiresIn: 60 * 60 * 24 * 30,
        user: {
          id: mobileUser.tradingUser.userID,
          email: mobileUser.tradingUser.email,
          name: mobileUser.authUser.name,
          image: mobileUser.authUser.image,
          hasMobilePin: Boolean(mobileUser.authUser.mobilePinHash),
        },
      },
    };
  }

  async refreshMobileToken(req: Request, refreshToken: string) {
    if (!refreshToken) {
      return { ok: false as const, error: 'Refresh token is required' };
    }

    // Token checks return null instead of throwing, so anything thrown below is
    // a database/infrastructure failure and propagates as a 5xx instead of a
    // 401 that would sign the mobile user out.
    const refreshUser = verifyMobileRefreshToken(refreshToken);

    if (!refreshUser) {
      return { ok: false as const, error: 'Invalid refresh token' };
    }

    const tradingUser = await getTradingDatabase().query(api.users.getByUserIdOrEmail, {
      userId: refreshUser.id,
      email: refreshUser.email,
    });

    if (!tradingUser || tradingUser.email !== refreshUser.email) {
      return { ok: false as const, error: 'Invalid refresh token' };
    }

    const authUser = await getTradingDatabase().query(api.authUsers.getByEmail, {
      email: tradingUser.email,
    });

    const accessToken = createLegacyJwt({
      id: tradingUser.userID,
      email: tradingUser.email,
    });

    try {
      await this.ensureEngineUser(req, tradingUser.userID, tradingUser.email);
    } catch (error) {
      console.error('Failed to ensure refreshed mobile user in Engine:', error);
    }

    return {
      ok: true as const,
      data: {
        token: accessToken,
        accessToken,
        refreshToken,
        accessTokenExpiresIn: 60 * 60 * 24 * 7,
        refreshTokenExpiresIn: 60 * 60 * 24 * 30,
        user: {
          id: tradingUser.userID,
          email: tradingUser.email,
          name: authUser?.name || tradingUser.email,
          image: authUser?.image,
          hasMobilePin: Boolean(authUser?.mobilePinHash),
        },
      },
    };
  }

  async setMobilePin(req: Request, pin: unknown) {
    const mobileUser = await getMobileAuthUser(req);

    if (!mobileUser) {
      return { ok: false as const, error: 'No active auth session' };
    }

    if (!isValidPin(pin)) {
      return { ok: false as const, error: 'PIN must be 4 to 6 digits' };
    }

    await getTradingDatabase().mutation(api.authUsers.setMobilePin, {
      id: mobileUser.authUser.id,
      mobilePinHash: hashMobilePin(pin as string),
    });

    return {
      ok: true as const,
      data: { success: true, hasMobilePin: true },
    };
  }

  async login(email: string) {
    if (!email) {
      return { ok: false as const, error: 'Email is required' };
    }

    if (!jwtSecret) {
      console.error('JWT_SECRET is not configured');
      return { ok: false as const, error: 'Server configuration error' };
    }

    try {
      const existingTradingUser = await this.getTradingUserForEmail(email);
      const userId = existingTradingUser?.userID || uuidv4();
      // Short-lived, single-purpose: only /auth/verify accepts it, and it
      // exchanges it for a normal expiring access token.
      const token = createLoginLinkToken({ id: userId, email });

      if (config.NODE_ENV === 'production') {
        try {
          await sendEmailVerificationLink(email, token);
        } catch (emailError: unknown) {
          console.error(
            'Failed to send verification email:',
            emailError instanceof Error ? emailError.message : emailError,
          );
          return {
            ok: false as const,
            statusCode: 503,
            error: 'Could not send the sign-in link. Please try again.',
          };
        }
      }

      return {
        ok: true as const,
        data: { message: 'Verification link send', email },
      };
    } catch (error: unknown) {
      console.error('Login error:', error);
      return { ok: false as const, error: 'Failed to process login request' };
    }
  }

  async verifyEmailLink(req: Request, token: string) {
    if (!token) {
      return { ok: false as const, error: 'Invalid token ❌' };
    }

    // Signature, expiry and claims check; only login-link tokens are accepted here.
    const linkPayload = verifyLoginLinkTokenPayload(token, jwtSecret);
    if (!linkPayload) {
      return { ok: false as const, error: 'Token expired or invalid ❌' };
    }

    const { userId, email: userEmail } = linkPayload;

    try {
      const account = await ensureTradingUser(userId, userEmail);
      const result = await this.ensureEngineUser(req, account.userID, account.email);
      if (result.function === 'createUser') {
        if (result.message === account.userID) {
          // The access token travels in the URL fragment, which browsers never
          // send to a server, so it stays out of proxy and access logs.
          return {
            ok: true as const,
            redirect: `${config.FRONTEND_URL}/dashboard#token=${encodeURIComponent(
              createLegacyJwt({ id: account.userID, email: account.email }),
            )}`,
          };
        }

        return { ok: true as const, text: 'User already existed' };
      }
    } catch (error) {
      console.error('Sign-in link exchange failed:', { userId }, error);
      return {
        ok: false as const,
        error: 'Sign-in is temporarily unavailable. Please try the link again in a moment.',
        statusCode: 503,
      };
    }

    return { ok: false as const, error: 'Invalid token ❌' };
  }

  verifyAccessToken(token: string) {
    if (!token) {
      return { ok: false as const, error: 'No token provided.' };
    }

    const decoded = decodeAccessToken(token, jwtSecret);
    if (!decoded.ok) {
      return { ok: false as const, error: ACCESS_TOKEN_ERRORS[decoded.reason] };
    }

    return {
      ok: true as const,
      data: { userId: decoded.payload.userId, userEmail: decoded.payload.email },
    };
  }

  async verifyUser(req: Request, token: string) {
    const tokenResult = this.verifyAccessToken(token);
    if (!tokenResult.ok) {
      return tokenResult;
    }

    const { userId, userEmail } = tokenResult.data;

    let user = await getTradingDatabase().query(api.users.getByUserIdOrEmail, {
      userId,
      email: userEmail,
    });

    if (!user) {
      user = await this.getTradingUserForEmail(userEmail);
    }

    if (!user) {
      try {
        const result = await this.ensureEngineUser(req, userId, userEmail);

        if (result.function === 'createUser') {
          const userAfterCreation = await getTradingDatabase().query(api.users.getByUserIdOrEmail, {
            userId,
            email: userEmail,
          });

          if (userAfterCreation) {
            return {
              ok: true as const,
              data: {
                success: true,
                exists: true,
                userId: userAfterCreation.userID,
                message: 'User verified and exists in database',
              },
            };
          }
        }
      } catch (e) {
        console.error('Error creating user:', e);
      }

      return {
        ok: false as const,
        error: 'User not found in database and creation is in progress.',
        exists: false,
      };
    }

    return {
      ok: true as const,
      data: {
        success: true,
        exists: true,
        userId: user.userID,
        message: 'User verified and exists in database',
      },
    };
  }

  async ensureUser(req: Request, token: string) {
    const tokenResult = this.verifyAccessToken(token);
    if (!tokenResult.ok) {
      return tokenResult;
    }

    const { userId, userEmail } = tokenResult.data;

    const existingUser = await getTradingDatabase().query(api.users.getByUserIdOrEmail, {
      userId,
      email: userEmail,
    });
    const canonicalUserId = existingUser?.userID || userId;

    try {
      const result = await this.ensureEngineUser(req, canonicalUserId, userEmail);

      if (result.function === 'createUser') {
        return {
          ok: true as const,
          data: {
            success: true,
            message:
              result.message === canonicalUserId
                ? 'User ensured in Engine and DBStorage'
                : 'User creation initiated',
            userId: canonicalUserId,
          },
        };
      }

      return {
        ok: true as const,
        data: {
          success: true,
          message: 'User creation initiated',
          userId: canonicalUserId,
        },
      };
    } catch (e) {
      console.error('Error ensuring user:', e);
      return {
        ok: false as const,
        error: 'Failed to ensure user, but request was sent to Engine',
      };
    }
  }
}

export const authService = new AuthService();

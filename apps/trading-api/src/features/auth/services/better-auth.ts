import { expo } from '@better-auth/expo';
import { API_ROUTES, AUTH_CONFIG } from '@repo/utils/constants';
import { config } from '@repo/utils/env';
import { betterAuth } from 'better-auth';

import { convexAdapter } from './convex-adapter.js';
import { ensureTradingUser } from './trading-user.js';

export const auth = betterAuth({
  appName: AUTH_CONFIG.APP_NAME,
  baseURL: config.BACKEND_URL,
  basePath: API_ROUTES.AUTH_BASE,
  secret: config.BETTER_AUTH_SECRET || config.JWT_SECRET,
  database: convexAdapter(),
  plugins: [expo()],
  trustedOrigins: [
    config.FRONTEND_URL,
    config.BACKEND_URL,
    ...AUTH_CONFIG.MOBILE_ORIGINS,
    ...(config.NODE_ENV === 'development' ? AUTH_CONFIG.DEVELOPMENT_ORIGINS : []),
  ],
  socialProviders: {
    google: {
      clientId: config.GOOGLE_CLIENT_ID || '',
      clientSecret: config.GOOGLE_CLIENT_SECRET || '',
    },
  },
  user: {
    modelName: 'authUser',
    additionalFields: {
      // Written only by the server (authUsers.setMobilePin); `input: false`
      // stops clients setting them through better-auth's sign-up/update-user.
      mobilePinHash: {
        type: 'string',
        required: false,
        returned: false,
        input: false,
      },
      mobilePinSetAt: {
        type: 'date',
        required: false,
        returned: false,
        input: false,
      },
    },
  },
  session: {
    modelName: 'authSession',
  },
  account: {
    modelName: 'authAccount',
  },
  verification: {
    modelName: 'authVerification',
  },
  databaseHooks: {
    user: {
      create: {
        after: async (user) => {
          await ensureTradingUser(user.id, user.email);
        },
      },
    },
  },
});

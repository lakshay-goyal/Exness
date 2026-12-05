import { AUTH_CONFIG } from '@repo/utils/constants';

const LOCAL_DEV_ORIGIN = /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/;

const originOf = (url: string): string | null => {
  try {
    const { origin } = new URL(url);
    return origin === 'null' ? null : origin;
  } catch {
    return null;
  }
};

/**
 * Builds the CORS origin check. Browsers may call the API with credentials only
 * from the configured web/backend origins (production serves both from one
 * origin), the mobile app scheme, and — in development only — localhost on any
 * port. Requests without an Origin header (native apps, curl, same-origin GET)
 * are not affected by CORS.
 */
export const createCorsOriginPolicy = ({
  frontendUrl,
  backendUrl,
  nodeEnv,
}: {
  frontendUrl: string;
  backendUrl: string;
  nodeEnv: string;
}): ((origin: string | undefined) => boolean) => {
  const allowed = new Set<string>(
    [originOf(frontendUrl), originOf(backendUrl)].filter(
      (origin): origin is string => origin !== null,
    ),
  );
  const mobileOrigin = `${AUTH_CONFIG.MOBILE_SCHEME}://`;
  const isDevelopment = nodeEnv === 'development';

  return (origin) => {
    if (origin === undefined) return false;
    if (allowed.has(origin) || origin === mobileOrigin) return true;
    return isDevelopment && LOCAL_DEV_ORIGIN.test(origin);
  };
};

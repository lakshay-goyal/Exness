export function decodeJwtPayload(token: string) {
  try {
    const payload = token.split('.')[1];

    if (!payload) {
      return null;
    }

    const normalizedPayload = payload.replace(/-/g, '+').replace(/_/g, '/');
    const paddedPayload = normalizedPayload.padEnd(
      normalizedPayload.length + ((4 - (normalizedPayload.length % 4)) % 4),
      '=',
    );
    const decodeBase64 = typeof globalThis.atob === 'function' ? globalThis.atob : null;

    if (!decodeBase64) {
      return null;
    }

    return JSON.parse(decodeBase64(paddedPayload)) as {
      userId?: string;
      email?: string;
      exp?: number;
      type?: string;
    };
  } catch {
    return null;
  }
}

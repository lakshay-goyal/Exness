import { BACKEND_URL } from '../auth-client';
import { logAuthEvent } from '../auth-logger';
import { getAuthCookie } from '../session/session-requests';

export async function setMobilePin(pin: string) {
  const url = `${BACKEND_URL}/api/v1/auth/mobile/pin`;
  const authCookie = getAuthCookie();

  logAuthEvent('pin_save_requested', {
    url,
    pinLength: pin.length,
    hasAuthCookie: Boolean(authCookie),
  });

  const response = await fetch(url, {
    method: 'POST',
    credentials: 'omit',
    headers: {
      'Content-Type': 'application/json',
      Cookie: authCookie,
    },
    body: JSON.stringify({ pin }),
  });

  if (!response.ok) {
    const body: unknown = await response.json().catch(() => null);
    const error =
      body && typeof body === 'object' && 'error' in body && typeof body.error === 'string'
        ? body.error
        : 'Unable to save PIN';
    logAuthEvent(
      'pin_save_failed',
      {
        status: response.status,
        statusText: response.statusText,
        error,
      },
      'error',
    );
    throw new Error(error);
  }

  const data = (await response.json()) as {
    success: boolean;
    hasMobilePin: boolean;
  };

  logAuthEvent('pin_save_succeeded', {
    success: data.success,
    hasMobilePin: data.hasMobilePin,
  });

  return data;
}

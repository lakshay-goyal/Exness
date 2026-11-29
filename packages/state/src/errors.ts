interface ErrorLike {
  name?: unknown;
  message?: unknown;
  code?: unknown;
  isAxiosError?: unknown;
  response?: { data?: { message?: unknown; error?: unknown } };
}

/** True for an aborted request (thunk abort, AbortController, axios cancel). */
export const isCanceledError = (error: unknown): boolean => {
  if (error === null || typeof error !== 'object') return false;
  const { name, code } = error as ErrorLike;
  return name === 'AbortError' || name === 'CanceledError' || code === 'ERR_CANCELED';
};

/**
 * Human-readable message for a failed request: the backend's `message`/`error`
 * body field first, then the thrown Error's message, then the fallback.
 * Transport errors without a backend message (axios "Request failed with
 * status code 500") fall back instead of leaking the transport wording.
 */
export const describeError = (error: unknown, fallback: string): string => {
  if (error === null || typeof error !== 'object') return fallback;
  const like = error as ErrorLike;
  const body = like.response?.data;
  const fromBody = body?.message ?? body?.error;
  if (typeof fromBody === 'string' && fromBody !== '') return fromBody;
  if (like.isAxiosError === true) return fallback;
  return typeof like.message === 'string' && like.message !== '' ? like.message : fallback;
};

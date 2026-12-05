import { HTTP_STATUS } from '@repo/utils/constants';
import type { Request, RequestHandler } from 'express';

import ResponseWriter from '../http/api-response-writer.js';

/**
 * In-memory fixed-window limiter: at most `max` requests per key per
 * `windowMs`. Keys come from `keyOf`; a request without a key is not limited.
 * The map is bounded by `maxKeys` (expired windows are swept first, then the
 * oldest windows are dropped) so a flood of distinct keys cannot grow memory.
 * State is per process (per isolate on Workers), which is enough to stop one
 * client from hammering an endpoint; it is not a distributed quota.
 */
export const createFixedWindowRateLimiter = ({
  windowMs,
  max,
  keyOf,
  maxKeys = 10_000,
  now = Date.now,
  message = 'Too many requests. Please try again later.',
}: {
  windowMs: number;
  max: number;
  keyOf: (req: Request) => string | null;
  maxKeys?: number;
  now?: () => number;
  message?: string;
}): RequestHandler => {
  const windows = new Map<string, { startedAt: number; count: number }>();

  const makeRoom = (time: number): void => {
    for (const [key, window] of windows) {
      if (time - window.startedAt >= windowMs) windows.delete(key);
    }
    for (const key of windows.keys()) {
      if (windows.size < maxKeys) break;
      windows.delete(key); // insertion order: oldest window first
    }
  };

  return (req, res, next) => {
    const key = keyOf(req);
    if (key === null) {
      next();
      return;
    }

    const time = now();
    let window = windows.get(key);
    if (window === undefined || time - window.startedAt >= windowMs) {
      windows.delete(key);
      if (windows.size >= maxKeys) makeRoom(time);
      window = { startedAt: time, count: 0 };
      windows.set(key, window);
    }

    window.count += 1;
    if (window.count > max) {
      const retryAfterSeconds = Math.ceil((window.startedAt + windowMs - time) / 1000);
      res.setHeader('Retry-After', String(Math.max(retryAfterSeconds, 1)));
      ResponseWriter.error(res, HTTP_STATUS.TOO_MANY_REQUESTS, message);
      return;
    }
    next();
  };
};

/**
 * Client address for rate limiting. In production the API is reachable only
 * through Cloudflare (Tunnel -> nginx, or the Worker), whose edge overwrites
 * `CF-Connecting-IP` with the real client address; elsewhere the socket
 * address is used. Do not expose the API port publicly while relying on this.
 */
export const clientAddressOf = (req: Request): string | null => {
  const forwarded = req.header('cf-connecting-ip')?.trim();
  return forwarded || req.socket.remoteAddress || null;
};

/** Rate-limit key for a request body's email address (case/whitespace-insensitive). */
export const bodyEmailOf = (req: Request): string | null => {
  const email: unknown = (req.body as { email?: unknown } | undefined)?.email;
  return typeof email === 'string' && email.trim() ? email.trim().toLowerCase() : null;
};

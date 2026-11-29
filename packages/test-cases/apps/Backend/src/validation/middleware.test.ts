import { validateBody, validateHeaders, validateQuery } from '@repo/validation/middleware';
import { describe, expect, mock, test } from 'bun:test';
import type { NextFunction, Request, Response } from 'express';
import { z } from 'zod';

const fakeRes = () => {
  const res = { statusCode: 0, body: undefined as unknown } as {
    statusCode: number;
    body: unknown;
    status: (code: number) => typeof res;
    json: (body: unknown) => typeof res;
  };
  res.status = (code) => {
    res.statusCode = code;
    return res;
  };
  res.json = (body) => {
    res.body = body;
    return res;
  };
  return res;
};

const run = async (
  middleware: ReturnType<typeof validateBody>,
  req: Partial<Request>,
): Promise<{ res: ReturnType<typeof fakeRes>; next: ReturnType<typeof mock> }> => {
  const res = fakeRes();
  const next = mock(() => {});
  await middleware(req as Request, res as unknown as Response, next as unknown as NextFunction);
  return { res, next };
};

describe('validateRequest middleware', () => {
  test('replaces req.body with the parsed value and calls next', async () => {
    const req: Partial<Request> = { body: { n: 1, extra: true } };
    const { next } = await run(validateBody(z.object({ n: z.number() })), req);
    expect(next).toHaveBeenCalledTimes(1);
    expect(req.body).toEqual({ n: 1 });
  });

  test('replaces req.query with the coerced value', async () => {
    const req = { query: { n: '5' } } as unknown as Request;
    await run(validateQuery(z.object({ n: z.string().transform(Number) })), req);
    expect(req.query).toEqual({ n: 5 } as unknown as Request['query']);
  });

  test('responds 400 with the field name on an invalid body', async () => {
    const { res, next } = await run(validateBody(z.object({ n: z.number() })), {
      body: { n: 'x' },
    });
    expect(next).not.toHaveBeenCalled();
    expect(res.statusCode).toBe(400);
    expect((res.body as { message: string }).message).toContain('n');
  });

  test('responds 401 when header validation fails', async () => {
    const { res, next } = await run(validateHeaders(z.object({ authorization: z.string() })), {
      headers: {},
    });
    expect(next).not.toHaveBeenCalled();
    expect(res.statusCode).toBe(401);
  });
});

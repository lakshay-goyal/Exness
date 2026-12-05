import '@repo/utils/load-environment';

import type { TestResult } from '@repo/shared-contracts/automated-tests/smoke/test-api';
import { TOKEN_TTL, TOKEN_TYPES } from '@repo/utils/constants';
import { config } from '@repo/utils/env';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';

const BASE_URL = config.API_BASE_URL;
const JWT_SECRET = config.JWT_SECRET;

const results: TestResult[] = [];

async function test(
  name: string,
  fn: () => Promise<{ ok: boolean; status?: number; detail?: string }>,
): Promise<void> {
  try {
    const result = await fn();
    results.push({ name, ...result });
    const icon = result.ok ? 'PASS' : 'FAIL';
    console.info(`[${icon}] ${name}${result.detail ? ` — ${result.detail}` : ''}`);
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    results.push({ name, ok: false, detail });
    console.info(`[FAIL] ${name} — ${detail}`);
  }
}

async function request(
  method: string,
  path: string,
  options: {
    body?: unknown;
    token?: string;
    redirect?: RequestRedirect;
  } = {},
): Promise<Response> {
  const headers: Record<string, string> = {
    Accept: 'application/json',
  };

  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  if (options.token) {
    headers.Authorization = `Bearer ${options.token}`;
  }

  return fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    redirect: options.redirect ?? 'manual',
  });
}

function jsonOk(status: number, body: unknown): { ok: boolean; status: number; detail?: string } {
  const ok = status >= 200 && status < 300;
  return {
    ok,
    status,
    detail: ok ? undefined : `HTTP ${status}: ${JSON.stringify(body).slice(0, 120)}`,
  };
}

const testEmail = `api-test-${Date.now()}@example.com`;
const testUserId = uuidv4();
let authToken = '';
let createdOrderId = '';

console.info(`\nAPI smoke tests → ${BASE_URL}\n`);

await test('GET /api/health', async () => {
  const res = await request('GET', '/api/health');
  const body: unknown = await res.json();
  return jsonOk(res.status, body);
});

await test('GET /api/v1/supportedAssets', async () => {
  const res = await request('GET', '/api/v1/supportedAssets');
  const body: unknown = await res.json();
  const data = body && typeof body === 'object' && 'data' in body ? body.data : undefined;
  const ok = res.ok && Array.isArray(data);
  return { ok, status: res.status, detail: ok ? `${data.length} assets` : undefined };
});

await test('GET /api/v1/candles', async () => {
  const res = await request('GET', '/api/v1/candles?symbol=BTCUSDT&interval=1m&limit=10');
  const body: unknown = await res.json();
  return jsonOk(res.status, body);
});

await test('GET /api/v1/candles/diagnostics', async () => {
  const res = await request('GET', '/api/v1/candles/diagnostics');
  const body: unknown = await res.json();
  return jsonOk(res.status, body);
});

await test('GET /api/v1/trade', async () => {
  const res = await request('GET', '/api/v1/trade');
  const body: unknown = await res.json();
  return jsonOk(res.status, body);
});

await test('POST /api/v1/auth/login', async () => {
  const res = await request('POST', '/api/v1/auth/login', {
    body: { email: testEmail },
  });
  const body: unknown = await res.json();
  return jsonOk(res.status, body);
});

// Tokens shaped exactly like the API's own (mobile-auth.ts): typed and expiring.
// The emailed link carries a `login_link` token; /auth/verify exchanges it for
// an `access` token in the redirect fragment. The minted access token is the
// fallback when the redirect cannot be read.
const loginLinkToken = jwt.sign(
  { userId: testUserId, email: testEmail, type: TOKEN_TYPES.LOGIN_LINK },
  JWT_SECRET,
  { expiresIn: TOKEN_TTL.LOGIN_LINK },
);
authToken = jwt.sign(
  { userId: testUserId, email: testEmail, type: TOKEN_TYPES.ACCESS },
  JWT_SECRET,
  {
    expiresIn: TOKEN_TTL.ACCESS,
  },
);

const tokenFromRedirect = (location: string | null): string | null => {
  if (!location) return null;
  const hash = location.split('#')[1] ?? '';
  return new URLSearchParams(hash).get('token');
};

await test('GET /api/v1/auth/verify', async () => {
  const res = await request(
    'GET',
    `/api/v1/auth/verify?token=${encodeURIComponent(loginLinkToken)}`,
    { redirect: 'manual' },
  );
  const ok = res.status === 302 || res.status === 200;
  const issued = tokenFromRedirect(res.headers.get('location'));
  if (issued) authToken = issued;
  return {
    ok,
    status: res.status,
    detail: ok ? (issued ? 'access token issued' : 'text ok') : await res.text(),
  };
});

await test('POST /api/v1/auth/verify-user', async () => {
  for (let attempt = 0; attempt < 5; attempt++) {
    const res = await request('POST', '/api/v1/auth/verify-user', { token: authToken });
    const body: unknown = await res.json();
    if (res.ok) {
      return jsonOk(res.status, body);
    }
    if (attempt < 4) {
      await new Promise((r) => setTimeout(r, 1000));
    } else {
      return jsonOk(res.status, body);
    }
  }
  return { ok: false, detail: 'unreachable' };
});

await test('POST /api/v1/auth/ensure-user', async () => {
  const res = await request('POST', '/api/v1/auth/ensure-user', { token: authToken });
  const body: unknown = await res.json();
  return jsonOk(res.status, body);
});

await test('GET /api/auth/get-session', async () => {
  const res = await request('GET', '/api/auth/get-session');
  const ok = res.status === 200;
  return { ok, status: res.status };
});

await test('GET /api/v1/balance', async () => {
  const res = await request('GET', '/api/v1/balance', { token: authToken });
  const body: unknown = await res.json();
  return jsonOk(res.status, body);
});

// Quote from the API's own latest candle; the engine executes at its live price
// and only checks the quote against slippage, so a wide tolerance is used.
const latestBtcPrice = async (): Promise<number | null> => {
  const res = await request('GET', '/api/v1/candles?symbol=BTC&interval=1m&limit=1');
  if (!res.ok) return null;
  const body = (await res.json()) as { data?: { data?: Array<{ close?: unknown }> } };
  const close = Number(body.data?.data?.at(-1)?.close);
  return Number.isFinite(close) && close > 0 ? close : null;
};

await test('POST /api/v1/trade/create', async () => {
  const price = await latestBtcPrice();
  if (price === null) {
    return { ok: false, detail: 'no BTC price from /api/v1/candles' };
  }
  const res = await request('POST', '/api/v1/trade/create', {
    token: authToken,
    body: {
      symbol: 'BTC',
      type: 'buy',
      quantity: 0.001,
      leverage: 1,
      bid: price,
      ask: price,
      slippage: 5,
    },
  });
  const body: unknown = await res.json();
  if (res.ok && body && typeof body === 'object' && 'data' in body) {
    const data = body.data;
    if (data && typeof data === 'object') {
      const id = 'orderId' in data ? data.orderId : 'id' in data ? data.id : undefined;
      if (typeof id === 'string') createdOrderId = id;
    }
  }
  return jsonOk(res.status, body);
});

await test('GET /api/v1/trade/open', async () => {
  const res = await request('GET', '/api/v1/trade/open', { token: authToken });
  const body: unknown = await res.json();
  return jsonOk(res.status, body);
});

if (createdOrderId) {
  await test('POST /api/v1/trade/close', async () => {
    const res = await request('POST', '/api/v1/trade/close', {
      token: authToken,
      body: { orderId: createdOrderId },
    });
    const body: unknown = await res.json();
    return jsonOk(res.status, body);
  });
} else {
  results.push({
    name: 'POST /api/v1/trade/close',
    ok: false,
    detail: 'skipped — no orderId from create',
  });
  console.info('[SKIP] POST /api/v1/trade/close — no orderId from create');
}

await test('GET /api/v1/trade/close', async () => {
  const res = await request('GET', '/api/v1/trade/close', { token: authToken });
  const body: unknown = await res.json();
  return jsonOk(res.status, body);
});

const passed = results.filter((r) => r.ok).length;
const failed = results.filter((r) => !r.ok).length;

console.info(`\n${passed}/${results.length} passed, ${failed} failed\n`);

if (failed > 0) {
  process.exit(1);
}

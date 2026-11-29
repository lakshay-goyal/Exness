import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { ENV_DEFAULTS } from '@repo/utils/constants';
import { createEnvironmentConfig } from '@repo/utils/env';
import { createMobileConfig, createWebConfig } from '@repo/utils/env/public';
import { envSchema } from '@repo/utils/env/schema';
import { describe, expect, test } from 'bun:test';

const root = resolve(import.meta.dir, '../../../..');

describe('central environment configuration', () => {
  test('allows a service to read defaults without other services secrets', () => {
    const config = createEnvironmentConfig(() => ({}));
    expect(config.PORT).toBe(ENV_DEFAULTS.PORT);
    expect(config.ENGINE_URL).toBe(ENV_DEFAULTS.ENGINE_URL);
    expect(config.API_BASE_URL).toBe(ENV_DEFAULTS.BACKEND_URL);
    expect(() => config.REDIS_URL).toThrow('Missing required environment variable: REDIS_URL');
    expect(() => config.CONVEX_SERVER_SECRET).toThrow('CONVEX_SERVER_SECRET');
    expect(() => config.JWT_SECRET).toThrow('JWT_SECRET');
  });

  test('reads bindings lazily and preserves explicit overrides', () => {
    let source: Record<string, string> = {};
    const config = createEnvironmentConfig(() => source);
    source = {
      PORT: '9000',
      CONVEX_URL: 'https://example.convex.cloud',
      CONVEX_SERVER_SECRET: 'server-secret',
      JWT_SECRET: 'jwt-secret',
      API_BASE_URL: 'https://api.example.com',
    };
    expect(config.PORT).toBe(9000);
    expect(config.CONVEX_URL).toBe('https://example.convex.cloud');
    expect(config.CONVEX_SERVER_SECRET).toBe('server-secret');
    expect(config.JWT_SECRET).toBe('jwt-secret');
    expect(config.API_BASE_URL).toBe('https://api.example.com');
  });

  test('rejects invalid ports and empty required settings', () => {
    for (const port of ['0', '-1', 'abc', '1.5']) {
      expect(envSchema.safeParse({ PORT: port }).success).toBe(false);
    }
    expect(envSchema.safeParse({ CONVEX_SERVER_SECRET: '' }).success).toBe(false);
  });

  test('preserves same-origin web URLs and mobile logging behavior', () => {
    expect(createWebConfig('').BACKEND_URL).toBe('');
    expect(createWebConfig(undefined).BACKEND_URL).toBe(ENV_DEFAULTS.BACKEND_URL);
    expect(createMobileConfig('', undefined, false).BACKEND_URL).toBe(ENV_DEFAULTS.BACKEND_URL);
    expect(createMobileConfig('https://api.example.com', 'true', false).AUTH_LOGS_ENABLED).toBe(
      true,
    );
    expect(createMobileConfig(undefined, 'false', true).AUTH_LOGS_ENABLED).toBe(true);
    expect(createMobileConfig(undefined, 'false', false).AUTH_LOGS_ENABLED).toBe(false);
  });

  test('keeps framework env examples in sync with utils', () => {
    for (const [source, destination] of [
      ['services.env.example', '.env.example'],
      ['worker.env.example', 'apps/trading-api/.dev.vars.example'],
      ['web.env.example', 'apps/web-trading-client/.env.example'],
      ['mobile.env.example', 'apps/mobile-trading-client/.env.example'],
      ['convex.env.example', 'packages/trading-database/.env.example'],
    ] as const) {
      expect(readFileSync(resolve(root, destination), 'utf8')).toBe(
        readFileSync(resolve(root, 'packages/utils/env', source), 'utf8'),
      );
    }
  });

  test('documents every server setting in the canonical service example', () => {
    const example = readFileSync(resolve(root, 'packages/utils/env/services.env.example'), 'utf8');
    const documented = new Set(
      [...example.matchAll(/^#?\s*([A-Z][A-Z_0-9]*)=/gm)].map((match) => match[1]),
    );
    expect(Object.keys(envSchema.shape).filter((key) => !documented.has(key))).toEqual([]);
  });

  test('keeps constants and public configuration browser-bundle safe', async () => {
    const result = await Bun.build({
      entrypoints: [
        resolve(root, 'packages/utils/src/index.ts'),
        resolve(root, 'packages/utils/src/env/public-config.ts'),
      ],
      target: 'browser',
    });
    expect(result.success).toBe(true);
    const output = (await Promise.all(result.outputs.map((artifact) => artifact.text()))).join(
      '\n',
    );
    expect(output).not.toMatch(/JWT_SECRET|CONVEX_SERVER_SECRET|node:fs|node:net|dotenv/);
  });
});

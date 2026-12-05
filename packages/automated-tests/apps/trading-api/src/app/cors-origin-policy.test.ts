import { describe, expect, test } from 'bun:test';

import { createCorsOriginPolicy } from '../../../../../../apps/trading-api/src/app/cors-origin-policy.js';

const production = createCorsOriginPolicy({
  frontendUrl: 'https://exness.example.com/',
  backendUrl: 'https://exness.example.com',
  nodeEnv: 'production',
});
const development = createCorsOriginPolicy({
  frontendUrl: 'http://localhost:3001',
  backendUrl: 'http://localhost:8000',
  nodeEnv: 'development',
});

describe('createCorsOriginPolicy', () => {
  test('allows the configured web origin and the mobile app scheme', () => {
    expect(production('https://exness.example.com')).toBe(true);
    expect(production('exness-mobile://')).toBe(true);
  });

  test('refuses any other origin in production, including localhost', () => {
    expect(production('https://evil.example')).toBe(false);
    expect(production('https://exness.example.com.evil.example')).toBe(false);
    expect(production('http://localhost:3000')).toBe(false);
    expect(production(undefined)).toBe(false);
  });

  test('allows localhost on any port only in development', () => {
    expect(development('http://localhost:8081')).toBe(true);
    expect(development('http://127.0.0.1:3000')).toBe(true);
    expect(development('http://localhost.evil.example')).toBe(false);
  });
});

---
paths:
  - "**/*.test.ts"
  - "**/*.test.tsx"
---

# Test rules

- Runner is `bun test` (`import { describe, test, expect } from 'bun:test'`). Test files sit beside the code: `x.service.ts` → `x.service.test.ts`.
- Name tests for the business scenario: `test('rejects an order when free margin is below required margin')`.
- Assert what a caller can observe: returned value, thrown `ApiError` status, in-memory state after a handler, the persistence event emitted. Never assert that a mock was called.
- Cover every error path, not just the happy path. Replace only real seams (engine client, `getTradingDatabase()`, Redis) with small in-test fakes.
- Deterministic: no real network, no wall-clock sleeps; inject time and prices.
- A test is never deleted, skipped (`test.skip`) or focused (`test.only`) to make a check pass.

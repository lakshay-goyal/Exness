import type { EngineCommand } from '@repo/shared-contracts';

export type EngineCommandParseResult =
  | { ok: true; command: EngineCommand }
  | { ok: false; error: string };

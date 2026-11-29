import type { EngineCommand } from '@repo/types';

export type EngineCommandParseResult =
  | { ok: true; command: EngineCommand }
  | { ok: false; error: string };

import type { EngineCommand, EngineResponse } from '@repo/shared-contracts';

export type EngineCommandHandlers = {
  [Name in EngineCommand['function']]: (
    command: Extract<EngineCommand, { function: Name }>,
  ) => EngineResponse | Promise<EngineResponse>;
};

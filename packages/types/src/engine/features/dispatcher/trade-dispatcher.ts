import type { EngineCommand, EngineResponse } from '@repo/types';

export type Handlers = {
  [Name in EngineCommand['function']]: (
    command: Extract<EngineCommand, { function: Name }>,
  ) => EngineResponse | Promise<EngineResponse>;
};

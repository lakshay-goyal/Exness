export class EngineResponseError extends Error {
  constructor() {
    super('Engine returned a malformed response');
    this.name = 'EngineResponseError';
  }
}

export class EngineTimeoutError extends Error {
  constructor(timeoutMs: number) {
    super(`Engine request timed out after ${timeoutMs}ms`);
    this.name = 'EngineTimeoutError';
  }
}

export class EngineTimeoutError extends Error {
  constructor(timeoutMs: number) {
    super(`Engine request timed out after ${timeoutMs}ms`);
    this.name = 'EngineTimeoutError';
  }
}

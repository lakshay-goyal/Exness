export class EngineResponseError extends Error {
  constructor() {
    super('Engine returned a malformed response');
    this.name = 'EngineResponseError';
  }
}

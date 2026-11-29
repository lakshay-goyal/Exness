export type EngineFetch = (path: string, init: RequestInit) => Promise<Response>;

export interface RequestWithApp {
  app: { locals: Record<string, unknown> };
}

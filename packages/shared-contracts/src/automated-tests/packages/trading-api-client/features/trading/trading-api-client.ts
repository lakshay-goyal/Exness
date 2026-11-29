export interface Call {
  url: string;
  init: RequestInit;
}

export type Routes = [path: string, response: { status?: number; body: unknown }][];

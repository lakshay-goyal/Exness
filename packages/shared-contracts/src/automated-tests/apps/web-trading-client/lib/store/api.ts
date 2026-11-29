export interface Call {
  method: 'get' | 'post';
  url: string;
  body?: unknown;
  config?: { headers?: Record<string, string>; params?: unknown };
}

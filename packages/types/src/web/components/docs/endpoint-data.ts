export type Schema = Record<string, unknown>;

export interface Field {
  name: string;
  type: string;
  required: boolean;
  description: string;
  location?: string;
}

export interface ResponseInfo {
  code: string;
  description: string;
  example?: unknown;
}

export interface Endpoint {
  id: string;
  method: string;
  path: string;
  summary: string;
  description: string;
  secured: boolean;
  params: Field[];
  body: Field[];
  bodyExample?: unknown;
  responses: ResponseInfo[];
  curl: string;
}

export interface EndpointGroup {
  tag: string;
  slug: string;
  endpoints: Endpoint[];
}

import { openapiSpec } from '@/lib/openapi-spec';
import { ENDPOINT_GROUPS, groupSlug } from '@/components/docs/DocSection';

/* Small, dependency-free helpers that turn the OpenAPI document into
 * what the docs page renders: grouped endpoints, field tables, example
 * payloads and a ready-to-paste curl command. */

type Schema = Record<string, unknown>;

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

const GROUP_ORDER: readonly string[] = ENDPOINT_GROUPS;

export const GROUP_COPY: Record<string, string> = {
  Authentication: 'Login, email verification, mobile session tokens and PIN management.',
  'Market Data': 'Supported assets, live prices, candlestick data and aggregate refresh.',
  'User Profile': 'Authenticated balance retrieval for the trading dashboard.',
  'Trading Operations': 'Create, list open, close orders and closed order history.',
  General: 'Service health and liveness.',
};

export const BASE_URL = openapiSpec.servers[0]?.url ?? '/api/v1';

const isObj = (v: unknown): v is Schema => typeof v === 'object' && v !== null && !Array.isArray(v);

export const slugify = (s: string): string =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

function resolve(schema: unknown, depth = 0): Schema {
  if (!isObj(schema) || depth > 6) return {};
  const ref = schema.$ref;
  if (typeof ref === 'string') {
    const name = ref.split('/').pop() ?? '';
    return resolve(openapiSpec.components?.schemas?.[name], depth + 1);
  }
  return schema;
}

function typeOf(schema: unknown): string {
  const s = resolve(schema);
  if (Array.isArray(s.enum)) return s.enum.map(String).join(' | ');
  if (s.type === 'array') return `${typeOf(s.items)}[]`;
  const t = typeof s.type === 'string' ? s.type : 'object';
  return typeof s.format === 'string' ? `${t} · ${s.format}` : t;
}

export function exampleOf(schema: unknown, depth = 0): unknown {
  const s = resolve(schema);
  if (depth > 6) return null;
  if (s.example !== undefined) return s.example;
  if (s.default !== undefined) return s.default;
  if (Array.isArray(s.enum) && s.enum.length > 0) return s.enum[0];
  switch (s.type) {
    case 'array':
      return [exampleOf(s.items, depth + 1)];
    case 'string':
      return 'string';
    case 'number':
    case 'integer':
      return 0;
    case 'boolean':
      return true;
    default: {
      const props = isObj(s.properties) ? s.properties : {};
      return Object.fromEntries(
        Object.entries(props).map(([k, v]) => [k, exampleOf(v, depth + 1)]),
      );
    }
  }
}

function fieldsOf(schema: unknown): Field[] {
  const s = resolve(schema);
  const req = Array.isArray(s.required) ? s.required.map(String) : [];
  const props = isObj(s.properties) ? s.properties : {};
  return Object.entries(props).map(([name, raw]) => {
    const p = resolve(raw);
    return {
      name,
      type: typeOf(p),
      required: req.includes(name),
      description: typeof p.description === 'string' ? p.description : '',
    };
  });
}

function buildCurl(method: string, path: string, secured: boolean, query: string, body: unknown) {
  const lines = [`curl -X ${method} "$API_URL${BASE_URL}${path}${query}"`];
  if (secured) lines.push(`  -H "Authorization: Bearer $TOKEN"`);
  if (body !== undefined) {
    lines.push(`  -H "Content-Type: application/json"`);
    lines.push(`  -d '${JSON.stringify(body)}'`);
  }
  return lines.join(' \\\n');
}

export function getEndpointGroups(): EndpointGroup[] {
  const groups = new Map<string, Endpoint[]>();

  for (const [path, ops] of Object.entries(openapiSpec.paths)) {
    for (const [rawMethod, op] of Object.entries(ops)) {
      const method = rawMethod.toUpperCase();
      const tag = op.tags?.[0] ?? 'General';
      // No per-operation override → inherits the global bearerAuth requirement.
      const secured =
        op.security === undefined ||
        (Array.isArray(op.security) ? op.security.length > 0 : op.security);

      const rawParams = (op.parameters ?? []) as Array<Schema & { name: string; in: string }>;
      const params: Field[] = rawParams.map((p) => ({
        name: p.name,
        location: p.in,
        type: typeOf(p.schema ?? { type: p.type }),
        required: Boolean(p.required),
        description: typeof p.description === 'string' ? p.description : '',
      }));
      const query = rawParams
        .filter((p) => p.required && p.in === 'query')
        .map((p) => `${p.name}=${String(p.example ?? exampleOf(p.schema))}`)
        .join('&');

      const bodySchema: unknown = isObj(op.requestBody)
        ? (op.requestBody as { content?: Record<string, { schema?: unknown }> }).content?.[
            'application/json'
          ]?.schema
        : undefined;
      const bodyExample = bodySchema ? exampleOf(bodySchema) : undefined;

      const responses: ResponseInfo[] = Object.entries(op.responses).map(([code, r]) => {
        const content = r.content?.['application/json'];
        const example =
          content?.example ?? r.example ?? (content?.schema ? exampleOf(content.schema) : undefined);
        return { code, description: r.description, example };
      });

      const list = groups.get(tag) ?? [];
      list.push({
        id: `${method.toLowerCase()}-${slugify(path) || 'root'}`,
        method,
        path,
        summary: op.summary,
        description: op.description,
        secured,
        params,
        body: bodySchema ? fieldsOf(bodySchema) : [],
        bodyExample,
        responses,
        curl: buildCurl(method, path, secured, query ? `?${query}` : '', bodyExample),
      });
      groups.set(tag, list);
    }
  }

  const rank = (t: string): number => {
    const i = GROUP_ORDER.indexOf(t);
    return i === -1 ? GROUP_ORDER.length : i;
  };
  return [...groups.entries()]
    .sort(([a], [b]) => rank(a) - rank(b))
    .map(([tag, endpoints]) => ({ tag, slug: groupSlug(tag), endpoints }));
}

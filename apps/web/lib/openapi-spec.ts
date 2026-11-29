import type { OpenApiSpec } from '@repo/types/web/lib/openapi-spec';

import openapiSpecRaw from '../public/openapi.json';

export const openapiSpec = openapiSpecRaw as unknown as OpenApiSpec;

export type { OpenApiSpec } from '@repo/types/web/lib/openapi-spec';

import type { OpenApiSpec } from '@repo/shared-contracts/web-trading-client/lib/openapi-spec';

import openapiSpecRaw from '../public/openapi.json';

export const openapiSpec = openapiSpecRaw as unknown as OpenApiSpec;

export type { OpenApiSpec } from '@repo/shared-contracts/web-trading-client/lib/openapi-spec';

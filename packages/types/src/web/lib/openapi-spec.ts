export interface OpenApiSpec {
  openapi: string;
  info: {
    title: string;
    description: string;
    version: string;
    contact?: {
      name?: string;
      email?: string;
    };
  };
  servers: { url: string; description?: string }[];
  paths: Record<
    string,
    Record<
      string,
      {
        summary: string;
        description: string;
        tags?: string[];
        security?: boolean | unknown[];
        parameters?: {
          name: string;
          in: string;
          required: boolean;
          description: string;
          schema?: unknown;
          type?: string;
        }[];
        requestBody?: unknown;
        responses: Record<
          string,
          {
            description: string;
            content?: {
              'application/json': {
                schema: unknown;
                example?: unknown;
              };
            };
            example?: unknown;
          }
        >;
      }
    >
  >;
  components?: {
    securitySchemes?: Record<string, unknown>;
    schemas?: Record<string, unknown>;
  };
}

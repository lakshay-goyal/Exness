# Backend - Express API (port 8000). Local/Compose image; on Cloudflare the same code runs as a Worker (apps/Backend/src/worker.ts).

FROM oven/bun:1.2.18 AS base
WORKDIR /app

COPY package.json bun.lock turbo.json ./
COPY packages ./packages
COPY apps/Backend ./apps/Backend

RUN bun install

# Bundle entry + deps so the runtime image needs no node_modules.
FROM base AS builder
RUN bun build apps/Backend/src/index.ts --outdir apps/Backend/dist --target bun --sourcemap

# Development - full deps + source (docker-compose.dev.yml bind-mounts source).
FROM base AS development
WORKDIR /app/apps/Backend
CMD ["bun", "run", "dev"]

# Production - must remain the LAST stage (compose builds without --target).
FROM oven/bun:1.2.18-slim AS production
WORKDIR /app
COPY --from=builder /app/apps/Backend/dist ./apps/Backend/dist
EXPOSE 8000
CMD ["bun", "apps/Backend/dist/index.js"]

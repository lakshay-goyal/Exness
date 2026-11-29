# Backend - Express API (port 8000). Local/Compose image; on Cloudflare the same code runs as a Worker (apps/trading-api/src/worker.ts).

FROM oven/bun:1.2.18 AS base
WORKDIR /app

COPY package.json bun.lock turbo.json ./
COPY packages ./packages
COPY apps/trading-api ./apps/trading-api

RUN bun install

# Bundle entry + deps so the runtime image needs no node_modules.
FROM base AS builder
RUN bun build apps/trading-api/src/index.ts --outdir apps/trading-api/dist --target bun --sourcemap

# Development - full deps + source (docker-compose.dev.yml bind-mounts source).
FROM base AS development
WORKDIR /app/apps/trading-api
CMD ["bun", "run", "dev"]

# Production - must remain the LAST stage (compose builds without --target).
FROM oven/bun:1.2.18-slim AS production
WORKDIR /app
COPY --from=builder /app/apps/trading-api/dist ./apps/trading-api/dist
EXPOSE 8000
CMD ["bun", "apps/trading-api/dist/index.js"]

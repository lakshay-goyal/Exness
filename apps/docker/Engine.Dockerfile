# Engine - market data + in-memory matching, HTTP RPC on :8080. Local/Compose image; on Cloudflare it ships inside Core.Dockerfile.

FROM oven/bun:1.2.18 AS base
WORKDIR /app

COPY package.json bun.lock turbo.json ./
COPY packages ./packages
COPY apps/Engine ./apps/Engine

RUN bun install

# Bundle entry + deps so the runtime image needs no node_modules.
FROM base AS builder
RUN bun build apps/Engine/src/index.ts --outdir apps/Engine/dist --target bun --sourcemap

# Development - full deps + source (docker-compose.dev.yml bind-mounts source).
FROM base AS development
WORKDIR /app/apps/Engine
CMD ["bun", "run", "dev"]

# Production - must remain the LAST stage (compose builds without --target).
FROM oven/bun:1.2.18-slim AS production
WORKDIR /app
COPY --from=builder /app/apps/Engine/dist ./apps/Engine/dist
EXPOSE 8080
CMD ["bun", "apps/Engine/dist/index.js"]

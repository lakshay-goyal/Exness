# Engine - market data + in-memory matching, HTTP RPC on :8080. Local/Compose image; on Cloudflare it ships inside trading-services.Dockerfile.

FROM oven/bun:1.2.18 AS base
WORKDIR /app

COPY package.json bun.lock turbo.json ./
COPY packages ./packages
COPY apps/order-execution-engine ./apps/order-execution-engine

RUN bun install

# Bundle entry + deps so the runtime image needs no node_modules.
FROM base AS builder
RUN bun build apps/order-execution-engine/src/index.ts --outdir apps/order-execution-engine/dist --target bun --sourcemap

# Development - full deps + source (docker-compose.dev.yml bind-mounts source).
FROM base AS development
WORKDIR /app/apps/order-execution-engine
CMD ["bun", "run", "dev"]

# Production - must remain the LAST stage (compose builds without --target).
FROM oven/bun:1.2.18-slim AS production
WORKDIR /app
COPY --from=builder /app/apps/order-execution-engine/dist ./apps/order-execution-engine/dist
EXPOSE 8080
CMD ["bun", "apps/order-execution-engine/dist/index.js"]

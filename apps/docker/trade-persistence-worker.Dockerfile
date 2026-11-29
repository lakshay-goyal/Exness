# DBstorage - Redis stream -> Convex persistence worker. Local/Compose image; on Cloudflare it ships inside trading-services.Dockerfile.

FROM oven/bun:1.2.18 AS base
WORKDIR /app

COPY package.json bun.lock turbo.json ./
COPY packages ./packages
COPY apps/trade-persistence-worker ./apps/trade-persistence-worker

RUN bun install

# Bundle entry + deps so the runtime image needs no node_modules.
FROM base AS builder
RUN bun build apps/trade-persistence-worker/src/index.ts --outdir apps/trade-persistence-worker/dist --target bun --sourcemap

# Development - full deps + source (docker-compose.dev.yml bind-mounts source).
FROM base AS development
WORKDIR /app/apps/trade-persistence-worker
CMD ["bun", "run", "dev"]

# Production - must remain the LAST stage (compose builds without --target).
FROM oven/bun:1.2.18-slim AS production
WORKDIR /app
COPY --from=builder /app/apps/trade-persistence-worker/dist ./apps/trade-persistence-worker/dist

CMD ["bun", "apps/trade-persistence-worker/dist/index.js"]

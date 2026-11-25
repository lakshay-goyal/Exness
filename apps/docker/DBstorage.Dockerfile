# DBstorage - Redis stream -> Convex persistence worker. Local/Compose image; on Cloudflare it ships inside Core.Dockerfile.

FROM oven/bun:1.2.18 AS base
WORKDIR /app

COPY package.json bun.lock turbo.json ./
COPY packages ./packages
COPY apps/DBstorage ./apps/DBstorage

RUN bun install

# Bundle entry + deps so the runtime image needs no node_modules.
FROM base AS builder
RUN bun build apps/DBstorage/src/index.ts --outdir apps/DBstorage/dist --target bun --sourcemap

# Development - full deps + source (docker-compose.dev.yml bind-mounts source).
FROM base AS development
WORKDIR /app/apps/DBstorage
CMD ["bun", "run", "dev"]

# Production - must remain the LAST stage (compose builds without --target).
FROM oven/bun:1.2.18-slim AS production
WORKDIR /app
COPY --from=builder /app/apps/DBstorage/dist ./apps/DBstorage/dist

CMD ["bun", "apps/DBstorage/dist/index.js"]

# Core runtime for Cloudflare Containers: the always-on engine plus the
# DBstorage stream consumer in ONE image/instance (one always-on container is
# the only fixed compute cost of the deployment).
#   engine    - Binance bookTicker feed, in-memory matching, SL/TP, HTTP RPC :8080
#   dbstorage - Upstash stream -> Convex trade-history writer
# Cloudflare builds this for linux/amd64 via `wrangler deploy`.

FROM oven/bun:1.2.18 AS builder
WORKDIR /app

COPY package.json bun.lock turbo.json ./
COPY packages ./packages
COPY apps/Engine ./apps/Engine
COPY apps/DBstorage ./apps/DBstorage

RUN bun install

# Self-contained bundles: the runtime image needs no node_modules.
RUN bun build apps/Engine/src/index.ts --outdir dist/engine --target bun --sourcemap \
 && bun build apps/DBstorage/src/index.ts --outdir dist/dbstorage --target bun --sourcemap

FROM oven/bun:1.2.18-slim AS production
WORKDIR /app

COPY --from=builder /app/dist ./dist
COPY apps/docker/core-entrypoint.sh /app/core-entrypoint.sh

ENV NODE_ENV=production \
    ENGINE_PORT=8080
EXPOSE 8080

ENTRYPOINT ["/app/core-entrypoint.sh"]

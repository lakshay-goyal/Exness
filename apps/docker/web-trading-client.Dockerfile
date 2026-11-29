# Web - Next.js static export served by nginx, with /api proxied to the
# backend container: the same single-origin layout as the Cloudflare Worker
# (static assets + /api/* on one host).

FROM oven/bun:1.2.18 AS build

# `next build` runs under Node (the Bun runtime trips a CommonJS-wrapper bug
# while collecting page data). oven/bun ships no Node, so add it here.
RUN apt-get update \
  && apt-get install -y --no-install-recommends curl ca-certificates \
  && curl -fsSL https://deb.nodesource.com/setup_20.x | bash - \
  && apt-get install -y --no-install-recommends nodejs \
  && rm -rf /var/lib/apt/lists/*

WORKDIR /app
COPY package.json bun.lock turbo.json ./
COPY packages ./packages
COPY apps/web-trading-client ./apps/web-trading-client
RUN bun install

WORKDIR /app/apps/web-trading-client
# Inlined into the client bundle at build time. Empty = same origin (/api via nginx).
ARG NEXT_PUBLIC_BACKEND_URL=
ENV NEXT_PUBLIC_BACKEND_URL=$NEXT_PUBLIC_BACKEND_URL
RUN npx --no-install next build

FROM nginx:1.27-alpine AS runner
COPY apps/docker/web-nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/apps/web-trading-client/out /usr/share/nginx/html
EXPOSE 3001

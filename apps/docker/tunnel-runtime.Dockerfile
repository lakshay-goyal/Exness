FROM oven/bun:1.2.18-slim AS bun-runtime
WORKDIR /app
COPY index.js* ./
ENTRYPOINT ["bun", "index.js"]

FROM nginx:1.27-alpine AS web-runtime
COPY out/ /usr/share/nginx/html/

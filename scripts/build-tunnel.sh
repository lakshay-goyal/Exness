#!/usr/bin/env bash
set -euo pipefail
umask 022

repo_root=$(cd -- "$(dirname -- "$0")/.." && pwd)
cd "$repo_root"

bun build apps/order-execution-engine/src/index.ts --outdir dist/tunnel/engine --target bun --sourcemap
bun build apps/trade-persistence-worker/src/index.ts --outdir dist/tunnel/dbstorage --target bun --sourcemap
bun build apps/trading-api/src/index.ts --outdir dist/tunnel/backend --target bun --sourcemap
NEXT_PUBLIC_BACKEND_URL='' bunx turbo run build --filter=web-trading-client
mkdir -p dist/tunnel/web
rm -rf dist/tunnel/web/out
cp -R apps/web-trading-client/out dist/tunnel/web/out
mkdir -p dist/tunnel/web/out/.well-known
git rev-parse HEAD > dist/tunnel/web/out/.well-known/exness-release

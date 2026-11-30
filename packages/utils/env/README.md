# Environment and configuration reference

All environment examples are maintained here. Run `bun run env:sync` after editing them; tests check that their framework copies match.

| Canonical example                            | Copy used by tooling                                     | Used by                                                                               |
| -------------------------------------------- | -------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| [services.env.example](services.env.example) | Root `.env.example` → local `.env`                       | API, engine, persistence worker, email, database adapter, smoke tests, Docker Compose |
| [worker.env.example](worker.env.example)     | `apps/trading-api/.dev.vars.example` → `.dev.vars`       | Local Cloudflare Worker; production uses CI secrets                                   |
| [web.env.example](web.env.example)           | `apps/web-trading-client/.env.example` → `.env.local`    | Next.js public build configuration                                                    |
| [mobile.env.example](mobile.env.example)     | `apps/mobile-trading-client/.env.example` → `.env.local` | Expo public build configuration                                                       |
| [convex.env.example](convex.env.example)     | `packages/trading-database/.env.example` → `.env.local`  | Convex CLI and local backend setup                                                    |

## Runtime values

| Variable                                   | Consumers                                          | Requirement / default                                                                     |
| ------------------------------------------ | -------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| `NODE_ENV`                                 | All services                                       | `development`; deployed Worker/container use `production`                                 |
| `PORT`                                     | Bun API                                            | Positive integer; `8000`                                                                  |
| `ENGINE_PORT`                              | Engine HTTP server                                 | Positive integer; `8080`                                                                  |
| `ENGINE_URL`                               | Bun API → engine RPC                               | `http://localhost:8080`; Compose overrides the host                                       |
| `FRONTEND_URL`                             | API CORS, auth redirects/trusted origins           | `http://localhost:3001`; set the production web origin                                    |
| `BACKEND_URL`                              | API auth, email links                              | `http://localhost:8000`; set the production API origin                                    |
| `CONVEX_URL`                               | API, engine, persistence worker                    | Required on first database use                                                            |
| `CONVEX_SERVER_SECRET`                     | API, engine, persistence worker, Convex deployment | Required; set the same secret separately on the Convex deployment                         |
| `REDIS_URL`                                | Engine, persistence worker                         | Required; local `redis://localhost:6379`, production Upstash `rediss://…`                 |
| `JWT_SECRET`                               | API, API smoke test                                | Required for token signing/verification                                                   |
| `BETTER_AUTH_SECRET`                       | API                                                | Optional; falls back to `JWT_SECRET`                                                      |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | API Google sign-in                                 | Required when using Google OAuth                                                          |
| `USER_EMAIL`, `USER_PASSWORD`              | Email notifications                                | Required when sending verification mail; Gmail sender and app password                    |
| `API_BASE_URL`                             | API smoke test                                     | `http://localhost:8000`                                                                   |
| `NEXT_PUBLIC_BACKEND_URL`                  | Web                                                | `http://localhost:8000`; empty string means same origin; build time public value          |
| `EXPO_PUBLIC_BACKEND_URL`                  | Mobile                                             | `http://localhost:8000`; use a reachable host/device LAN address; build time public value |
| `EXPO_PUBLIC_AUTH_LOGS`                    | Mobile                                             | `true` enables logs; development also enables them; build time public value               |

The server schema and defaults live in `src/env/env.schema.ts` and `src/constants/configuration.ts`. Required server values fail when accessed; importing constants never parses the environment.

## Local infrastructure and CLI values

These are consumed by Compose/Convex rather than parsed by the application schema.

| Variable                                                   | Consumer                | Requirement / default                                                             |
| ---------------------------------------------------------- | ----------------------- | --------------------------------------------------------------------------------- |
| `REDIS_HOST_PORT`                                          | Compose                 | `6379`                                                                            |
| `CONVEX_PORT`, `CONVEX_SITE_PORT`, `CONVEX_DASHBOARD_PORT` | Compose and local setup | `3210`, `3211`, `6791`                                                            |
| `CONVEX_DOCKER_URL`                                        | Compose services        | `http://convex:3210`                                                              |
| `CONVEX_DEPLOYMENT`                                        | Convex CLI              | Selected hosted deployment, populated by Convex CLI                               |
| `CONVEX_SELF_HOSTED_URL`, `CONVEX_SELF_HOSTED_ADMIN_KEY`   | Convex CLI              | Generated into database `.env.local` by `setup:local` for self-hosted development |
| `CONVEX_AGENT_MODE`                                        | Convex CLI              | Optional `anonymous` mode                                                         |
| `CONVEX_DEPLOY_KEY`                                        | CI Convex deploy        | Hosted deployment key, stored in GitHub secrets                                   |

Compose supplies image-specific settings in [docker-compose.yml](../../../docker-compose.yml): `INSTANCE_NAME`, `CONVEX_CLOUD_ORIGIN`, `CONVEX_SITE_ORIGIN`, `DISABLE_BEACON`, `DISABLE_METRICS_ENDPOINT`, `RUST_LOG`, and dashboard `NEXT_PUBLIC_DEPLOYMENT_URL`. These belong to the upstream images, not the public trading clients.

## Deployment configuration

[The deployment workflow](../../../.github/workflows/deploy.yml) reads `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `TF_STATE_BUCKET`, `UPSTASH_EMAIL`, `UPSTASH_API_KEY`, `CONVEX_DEPLOY_KEY`, and the API auth/email secrets listed above from GitHub secrets. `WEB_DOMAIN` and `PUBLIC_URL` are GitHub variables. Terraform outputs supply Redis and Convex server secrets; the Convex URL is derived from the deployment key. CI maps the R2 credentials to `AWS_ACCESS_KEY_ID` / `AWS_SECRET_ACCESS_KEY` for Terraform state access. No deployment credentials belong in either public client env.

Terraform resource settings remain in [Cloudflare variables](../../../infra/cloudflare/variables.tf) (`project_name`, `upstash_primary_region`) and [bootstrap variables](../../../infra/bootstrap/variables.tf) (`cloudflare_account_id`, `project_name`, `state_bucket_location`). See [infra setup](../../../infra/README.md) for provisioning and CI configuration.

## Configuration file inventory

| Configuration                                  | Required location / owner                                                            |
| ---------------------------------------------- | ------------------------------------------------------------------------------------ |
| Runtime env, constants, infrastructure helpers | This package: `src/env`, `src/constants`, `src/infrastructure`                       |
| Env examples and complete variable reference   | This directory; tooling copies refreshed by `env:sync`                               |
| TypeScript presets                             | `packages/typescript-config/*.json`; per-workspace `tsconfig*.json` selects a preset |
| ESLint presets                                 | `packages/eslint-config/*`; root `eslint.config.mjs` scopes rules                    |
| Tailwind/PostCSS                               | `packages/tailwind-config/*`, web UI/app PostCSS, mobile Tailwind/NativeWind config  |
| Next.js                                        | `apps/web-trading-client/next.config.ts`, `components.json`                          |
| Expo/Metro/Babel/EAS                           | `apps/mobile-trading-client/{app.json,metro.config.cjs,babel.config.js,eas.json}`    |
| Convex schema and generated types              | `packages/trading-database/convex/`; generated files are owned by Convex             |
| Worker bindings, container image and cron      | `apps/trading-api/wrangler.jsonc`; `worker-configuration.d.ts` is generated          |
| Workspace task env/cache allowlists            | Root `turbo.json`; keep public/runtime env names in sync when adding variables       |
| Package exports, scripts, dependencies         | Root and per-workspace `package.json`, root `bun.lock`                               |
| Formatting and dead code                       | Root `.prettierrc*`, `.prettierignore`, `.editorconfig`, `knip.jsonc`                |
| Docker                                         | Root `docker-compose*.yml`, `.dockerignore`, `apps/docker/*`                         |
| Terraform and CI                               | `infra/{bootstrap,cloudflare}/*.tf`, `.github/workflows/*.yml`                       |

# Exness Infrastructure (Cloudflare)

## Live production (Cloudflare Tunnel)

[`tunnel/main.tf`](tunnel/main.tf) manages the Cloudflare zone for `lakshaygoyal.in`, the Tunnel,
its ingress configuration and the proxied DNS record for `exness.lakshaygoyal.in`. Hostinger is the
registrar. The web app, Express API, engine, persistence worker, Redis and Convex run in Docker
on the Mac hosting the Tunnel connector.

A push to `main`:

1. Triggers GitHub Actions to validate Terraform and run the repository checks.
2. Is picked up by the host's five-minute LaunchAgent poll when the latest commit has passed those checks. [The release script](../scripts/deploy-tunnel.sh) builds the app, applies Terraform, updates Convex functions and starts the Compose services using the existing persistent volumes.
3. Appears as a verified release in [Deploy to Cloudflare Tunnel](../.github/workflows/deploy.yml) once the public site reports that commit and the API returns a healthy response. A newer push can supersede a pending commit.

On the Docker host, Terraform state is stored at `~/.config/exness-deploy/tunnel.tfstate`.
The deployment checkout is `~/.local/share/exness-deploy/repo`.

```sh
gh run list --workflow deploy.yml --branch main --limit 5
curl -fsS https://exness.lakshaygoyal.in/.well-known/exness-release
curl -fsS https://exness.lakshaygoyal.in/api/health
tail -n 60 ~/.config/exness-deploy/deploy.error.log
```

For CLI setup and the Hostinger nameserver steps, see the [HTML runbook](../docs/deployment-runbook.html).

## Optional Cloudflare-managed deployment

[`deploy-managed.yml`](../.github/workflows/deploy-managed.yml) is enabled by setting the repository
variable `EXNESS_MANAGED_DEPLOY=true`. It requires Workers Paid. Pause the Tunnel release scheduler
before moving the same hostname to the Worker. This stack uses the Cloudflare R2 S3-compatible
endpoint for Terraform state. The `AWS_*` variable names are the S3 client's convention for passing
R2 credentials.

```
infra/
├── bootstrap/    # one-time, run locally: R2 bucket for Terraform state
└── cloudflare/   # applied by CI: Upstash Redis + Convex server secret
apps/trading-api/wrangler.jsonc   # Worker + static web + engine container (wrangler deploy)
packages/trading-database/convex/           # Convex schema + functions (convex deploy)
```

## What runs where

| Component                                              | Cloudflare / SaaS service                                                                           | Always on? | Cost                          |
| ------------------------------------------------------ | --------------------------------------------------------------------------------------------------- | ---------- | ----------------------------- |
| Web (`apps/web-trading-client`, Next.js static export) | Workers Static Assets                                                                               | serverless | free                          |
| Backend API (`apps/trading-api`, Express)              | Worker (`src/worker.ts`, `nodejs_compat`)                                                           | serverless | included in Workers Paid      |
| Engine + DBstorage                                     | **1 Cloudflare Container** (`lite`: 1/16 vCPU, 256 MiB) behind the `EngineContainer` Durable Object | **yes**    | ≈ $2–3/mo over included usage |
| Keep-alive                                             | Worker cron `* * * * *` → engine `/health`                                                          | –          | included                      |
| ConvexServerClient                                     | Convex (users, open positions, trade history, better-auth)                                          | managed    | free tier                     |
| Persistence stream                                     | Upstash Redis (`stream:dbStorage`)                                                                  | managed    | free tier                     |
| Terraform state                                        | R2 bucket                                                                                           | –          | free tier                     |

**Total ≈ $7–8/month**: the $5 Workers Paid plan (required for Containers) plus
the always-on `lite` container. The old setup was one EC2 instance at about $35/month.

Why only the engine is always on: it holds the order book in memory and keeps a
Binance WebSocket open for SL/TP. Everything request/response-shaped (API, web)
is serverless. DBstorage shares the engine's container, so it adds no compute
cost.

The container measured ~65–90 MiB RSS locally, so `lite` has headroom. If it is
OOM-killed, set `"instance_type": "basic"` in `apps/trading-api/wrangler.jsonc`.
`basic` is 1 GiB and costs about $7/mo more.

## Request flow

```
Browser / mobile ──HTTPS──▶ Worker "exness"
   /*        → static assets (apps/web-trading-client/out)
   /api/*    → Express (better-auth, JWT, Convex reads/writes)
                 └─ trade RPC → Durable Object EngineContainer ("singleton")
                                   └─ container :8080 POST /rpc  (engine)
engine ──Convex mutation──▶ openPosition / closePosition (margin + position, atomic)
engine ──XADD──▶ Upstash stream:dbStorage ──XREADGROUP──▶ dbstorage ──▶ Convex orders
```

## One-time setup

1. **Cloudflare**: enable the Workers Paid plan. Create an API token with _Workers
   Scripts: Edit_, _Workers R2 Storage: Edit_, _Containers: Edit_, _Durable
   Objects_ and _Zone: Workers Routes / DNS: Edit_ on your domain's zone.
   Also create an **R2 API token** (R2 → Manage API tokens) for Terraform state.
   The domain's DNS zone must be on Cloudflare for the custom domain.
2. **Bootstrap the state bucket** (locally):

   ```sh
   cd infra/bootstrap
   export CLOUDFLARE_API_TOKEN=...
   terraform init
   terraform apply -var "cloudflare_account_id=<account-id>"
   ```

3. **Convex**: create a project at dashboard.convex.dev. Under _Settings → Deploy
   key_, create a **production** deploy key.
4. **Upstash**: create a management API key (console → Account → Management API).
5. **GitHub secrets** (Settings → Secrets and variables → Actions):

   | Secret                                      | Value                                  |
   | ------------------------------------------- | -------------------------------------- |
   | `CLOUDFLARE_API_TOKEN`                      | token from step 1                      |
   | `CLOUDFLARE_ACCOUNT_ID`                     | Cloudflare account ID                  |
   | `R2_ACCESS_KEY_ID` / `R2_SECRET_ACCESS_KEY` | R2 API token pair (Terraform state)    |
   | `TF_STATE_BUCKET`                           | `tf_state_bucket` bootstrap output     |
   | `UPSTASH_EMAIL` / `UPSTASH_API_KEY`         | Upstash account email + management key |
   | `CONVEX_DEPLOY_KEY`                         | Convex production deploy key           |
   | `JWT_SECRET`, `BETTER_AUTH_SECRET`          | `openssl rand -base64 32`              |
   | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`  | Google OAuth client                    |
   | `USER_EMAIL`, `USER_PASSWORD`               | Gmail sender + app password            |

   Optional repository **variable** `WEB_DOMAIN` (default `exness.lakshaygoyal.in`).
   Set it to empty to serve from `*.workers.dev` only; in that case also set the
   `PUBLIC_URL` variable to the workers.dev URL.
   Add `https://<WEB_DOMAIN>/api/auth/callback/google` as an authorised Google
   OAuth redirect URI.

6. **Push to `main`.**

`REDIS_URL` and `CONVEX_SERVER_SECRET` are produced by Terraform, so you never
set them. CI passes them straight to `convex env set` and `wrangler deploy
--secrets-file`, and they are masked in the logs.

## Day-2 operations

- **Logs**: `cd apps/trading-api && bunx wrangler tail`. Worker logs and container
  stdout (engine/dbstorage) also appear in the dashboard under _Workers → exness → Logs_.
- **Engine health**: `curl https://<domain>/api/health` checks the API. The engine
  is pinged every minute by the cron and logs `Engine health check failed` if it
  is down.
- **Rollback**: `bunx wrangler rollback` (Worker + container image), and
  `bunx convex deploy` from an older commit for functions.
- **Data**: Convex dashboard (tables `users`, `openOrders`, `orders`, `auth*`).
  Upstash console for the stream (`XINFO GROUPS stream:dbStorage`).
- **Teardown**: `bunx wrangler delete` in `apps/trading-api`, `terraform destroy` in
  `infra/cloudflare`, then delete the Convex project.

## Known trade-offs

- **Single engine instance**: matching state is in memory, so there is exactly
  one container (`max_instances: 1`). Cloudflare can restart it during host
  maintenance or a deploy. The engine reloads users and open positions from
  Convex on boot, and the cron restarts it within about a minute.
- **Engine ↔ Convex latency**: each open or close is one Convex mutation, an
  HTTPS round trip of tens of milliseconds. That is fine for a personal
  project, but it is not sub-millisecond.
- **Upstash free tier** (500K commands/month): DBstorage blocks for 30 s per
  read, which is about 90K commands/month when idle, plus one XADD per trade event.
- **Mobile** (`apps/mobile-trading-client`) ships with EAS. Point its backend URL at the
  Worker domain.

## Shared configuration reference

See [`packages/utils/env`](../packages/utils/env/README.md) for the full environment variable inventory, service requirements, and canonical env examples. Edit examples there and run `bun run env:sync` to refresh their framework copies.

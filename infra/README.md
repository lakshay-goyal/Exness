# Exness Infrastructure (Cloudflare)

## Live production (Cloudflare Tunnel)

[`tunnel/main.tf`](tunnel/main.tf) manages the Cloudflare zone for `lakshaygoyal.in`, the Tunnel,
its ingress configuration and the proxied DNS record for `exness.lakshaygoyal.in`. Hostinger is the
registrar. The web app, Express API, engine, persistence worker, Redis and Convex run in Docker
on a Hostinger Linux VPS, which also runs the Tunnel connector. (Production ran on a Mac until
2026-12; the macOS LaunchAgent steps in the runbook describe that host, which is now only a
fallback and must not run while the VPS serves, or traffic and data split across two databases.)

A push to `main`:

1. Triggers GitHub Actions to validate Terraform, run the repository checks and run the deploy build (`scripts/build-tunnel.sh`).
2. Is picked up by the host's five-minute systemd timer (`exness-deploy.timer`) when the latest commit has passed those checks. [The release script](../scripts/deploy-tunnel.sh) builds the app, applies Terraform, updates Convex functions and starts the Compose services using the existing persistent volumes; `--wait` fails the release unless the engine and backend healthchecks pass.
3. Appears as a verified release in [Deploy to Cloudflare Tunnel](../.github/workflows/deploy.yml) once the public site reports that commit and the API returns a healthy response. A newer push can supersede a pending commit.

On the Docker host, Terraform state is stored at `~/.config/exness-deploy/tunnel.tfstate`.
The deployment checkout is `~/.local/share/exness-deploy/repo`.

```sh
gh run list --workflow deploy.yml --branch main --limit 5
curl -fsS https://exness.lakshaygoyal.in/.well-known/exness-release
curl -fsS https://exness.lakshaygoyal.in/api/health
journalctl -u exness-deploy --since '1 hour ago'   # on the VPS
```

For CLI setup and the Hostinger nameserver steps, see the [HTML runbook](../docs/deployment-runbook.html).

## Terraform in this repository

[`tunnel/`](tunnel/main.tf) is the only Terraform stack. The release script applies it with local
state, and the Code quality workflow runs `terraform fmt -check` and `terraform validate` on it.

The Workers/Containers runtime code (`apps/trading-api/src/worker.ts`, `apps/trading-api/wrangler.jsonc`)
is still in the repository but has no deployment pipeline. Its Terraform stacks (`infra/bootstrap`,
`infra/cloudflare`) and the `deploy-managed.yml` workflow were removed because production never used
them. Restore them from Git history if you move to Cloudflare Containers.

## Shared configuration reference

See [`packages/utils/env`](../packages/utils/env/README.md) for the full environment variable inventory, service requirements, and canonical env examples. Edit examples there and run `bun run env:sync` to refresh their framework copies.

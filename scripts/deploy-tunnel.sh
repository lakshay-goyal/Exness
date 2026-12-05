#!/usr/bin/env bash
set -euo pipefail
umask 077

repo_root=$(cd -- "$(dirname -- "$0")/.." && pwd)
cd "$repo_root"
state_dir=${EXNESS_DEPLOY_STATE_DIR:-"$HOME/.config/exness-deploy"}
export EXNESS_DEPLOY_STATE_DIR="$state_dir"
export COMPOSE_FILE=docker-compose.yml:docker-compose.tunnel.yml
export TF_PLUGIN_CACHE_DIR="$state_dir/provider-cache"
mkdir -p "$TF_PLUGIN_CACHE_DIR"

# One deploy at a time. The lock records its owner's PID and boot id; a lock
# left behind by a crashed run or a reboot (owner gone, or a different boot) is
# broken instead of silently blocking every later deploy. A lock without an
# owner file (older script, or a run killed right after mkdir) is treated as
# stale once it is 10 minutes old.
lock_dir="$state_dir/deploy.lock"
boot_id=$(cat /proc/sys/kernel/random/boot_id 2>/dev/null || echo unknown)
release_lock() { rm -f "$lock_dir/owner"; rmdir "$lock_dir" 2>/dev/null || true; }
lock_is_stale() {
  local owner_pid owner_boot
  if [[ ! -f "$lock_dir/owner" ]]; then
    [[ -n "$(find "$lock_dir" -maxdepth 0 -mmin +10 2>/dev/null)" ]]
    return
  fi
  read -r owner_pid owner_boot < "$lock_dir/owner" || true
  [[ -z "$owner_pid" || "$owner_boot" != "$boot_id" ]] && return 0
  ! kill -0 "$owner_pid" 2>/dev/null
}
if ! mkdir "$lock_dir" 2>/dev/null; then
  if ! lock_is_stale; then
    printf 'Deploy lock %s is held by a running deploy; skipping.\n' "$lock_dir" >&2
    exit 0
  fi
  printf 'Breaking stale deploy lock %s.\n' "$lock_dir" >&2
  release_lock
  if ! mkdir "$lock_dir" 2>/dev/null; then
    printf 'Another deploy took the lock; skipping.\n' >&2
    exit 0
  fi
fi
printf '%s %s\n' "$$" "$boot_id" > "$lock_dir/owner"
trap release_lock EXIT

git fetch --quiet origin main
release=$(git rev-parse FETCH_HEAD)
if [[ -f "$state_dir/release.sha" && "$release" == "$(cat "$state_dir/release.sha")" ]]; then
  exit 0
fi

runs=$(curl -fsS --max-time 20 \
  "https://api.github.com/repos/lakshay-goyal/Exness/actions/workflows/quality.yml/runs?branch=main&event=push&head_sha=$release&per_page=10")
if ! jq -e --arg sha "$release" \
  'any(.workflow_runs[]; .head_sha == $sha and .conclusion == "success")' <<< "$runs" >/dev/null; then
  exit 0
fi

test -s "$state_dir/cloudflare-api-token"
test -s "$state_dir/cloudflare-account-id"
test -s .env
git checkout --detach "$release"
bun install --frozen-lockfile
bash scripts/build-tunnel.sh

export CLOUDFLARE_API_TOKEN="$(cat "$state_dir/cloudflare-api-token")"
export TF_VAR_cloudflare_account_id="$(cat "$state_dir/cloudflare-account-id")"
terraform -chdir=infra/tunnel init -input=false -lockfile=readonly
terraform -chdir=infra/tunnel apply -input=false -auto-approve -state="$state_dir/tunnel.tfstate"
tunnel_id=$(terraform -chdir=infra/tunnel output -state="$state_dir/tunnel.tfstate" -raw tunnel_id)
public_url=$(terraform -chdir=infra/tunnel output -state="$state_dir/tunnel.tfstate" -raw public_url)
connector_env=$(mktemp "$state_dir/connector.env.XXXXXX")
trap 'rm -f "$connector_env"; release_lock' EXIT
printf 'Authorization: Bearer %s\n' "$CLOUDFLARE_API_TOKEN" \
  | curl -fsS --header @- \
      "https://api.cloudflare.com/client/v4/accounts/$TF_VAR_cloudflare_account_id/cfd_tunnel/$tunnel_id/token" \
  | jq -er '"TUNNEL_TOKEN=" + .result' > "$connector_env"
if ! cmp -s "$connector_env" "$state_dir/connector.env"; then
  mv "$connector_env" "$state_dir/connector.env"
fi
unset CLOUDFLARE_API_TOKEN

bun run setup:local
docker compose up -d --build --wait --wait-timeout 120
docker compose up -d --no-deps --force-recreate web
docker compose --profile tunnel up -d cloudflared
curl -fsS --connect-timeout 5 --max-time 10 --retry 8 --retry-delay 5 \
  --retry-max-time 75 --retry-all-errors http://127.0.0.1:3301/api/health
curl -fsS --connect-timeout 5 --max-time 10 --retry 8 --retry-delay 5 \
  --retry-max-time 75 --retry-all-errors "$public_url/api/health"
served_release=$(curl -fsS --connect-timeout 5 --max-time 10 "$public_url/.well-known/exness-release")
if [[ "$served_release" != "$release" ]]; then
  printf 'Expected release %s at %s, found %s\n' "$release" "$public_url" "$served_release" >&2
  exit 1
fi
printf '%s\n' "$release" > "$state_dir/release.next"
mv "$state_dir/release.next" "$state_dir/release.sha"

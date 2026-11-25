# Infrastructure that is not app code. The app itself (Worker + static web +
# engine container) is deployed by `wrangler deploy` in CI, and Convex
# functions by `convex deploy` — neither has a Terraform resource for what we
# deploy (Cloudflare Containers / Convex functions).
#
#   Upstash Redis   - the engine -> DBstorage persistence stream (free tier)
#   server secret   - shared secret that guards every Convex function

resource "upstash_redis_database" "streams" {
  database_name  = "${var.project_name}-streams"
  region         = "global"
  primary_region = var.upstash_primary_region
  tls            = true
  # Streams are data, not cache: never evict them under memory pressure.
  eviction = false
}

resource "random_password" "convex_server_secret" {
  length  = 48
  special = false
}

locals {
  # rediss:// = TLS; Upstash uses the `default` user with the DB password.
  redis_url = "rediss://default:${upstash_redis_database.streams.password}@${upstash_redis_database.streams.endpoint}:${upstash_redis_database.streams.port}"
}

# Sensitive values are read by CI (`terraform output -raw`), masked, and handed
# to `wrangler deploy --secrets-file` and `convex env set`. They never appear
# in logs.

output "redis_url" {
  description = "Upstash Redis URL (TLS) for the engine container."
  value       = local.redis_url
  sensitive   = true
}

output "convex_server_secret" {
  description = "Shared secret required by every Convex function (CONVEX_SERVER_SECRET)."
  value       = random_password.convex_server_secret.result
  sensitive   = true
}

output "upstash_database_id" {
  description = "Upstash database ID (for the Upstash console)."
  value       = upstash_redis_database.streams.database_id
}

output "tf_state_bucket" {
  description = "R2 bucket for Terraform remote state. Set as the TF_STATE_BUCKET GitHub secret."
  value       = cloudflare_r2_bucket.tf_state.name
}

output "r2_s3_endpoint" {
  description = "S3-compatible endpoint the Terraform s3 backend uses for R2."
  value       = "https://${var.cloudflare_account_id}.r2.cloudflarestorage.com"
}

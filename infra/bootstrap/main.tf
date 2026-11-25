# One-time bootstrap: the R2 bucket that holds remote state for infra/cloudflare
# (replaces the old AWS S3 state bucket + GitHub OIDC role). Run locally:
#   export CLOUDFLARE_API_TOKEN=...
#   terraform init && terraform apply -var "cloudflare_account_id=<id>"
# State for this stack stays local on purpose (chicken-and-egg with the bucket).

resource "cloudflare_r2_bucket" "tf_state" {
  account_id = var.cloudflare_account_id
  name       = "${var.project_name}-tfstate"
  location   = var.state_bucket_location
}

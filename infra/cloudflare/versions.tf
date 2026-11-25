terraform {
  required_version = ">= 1.10.0"

  # Remote state in Cloudflare R2 through the S3-compatible API. CI writes
  # backend.hcl with `bucket` and `endpoints = { s3 = "<r2_s3_endpoint>" }`
  # (both bootstrap outputs) and exports the R2 API token pair as
  # AWS_ACCESS_KEY_ID / AWS_SECRET_ACCESS_KEY.
  backend "s3" {
    key                         = "exness/prod.tfstate"
    region                      = "auto"
    use_path_style              = true
    skip_credentials_validation = true
    skip_metadata_api_check     = true
    skip_region_validation      = true
    skip_requesting_account_id  = true
    skip_s3_checksum            = true
  }

  required_providers {
    upstash = {
      source  = "upstash/upstash"
      version = "~> 1.5"
    }
    random = {
      source  = "hashicorp/random"
      version = ">= 3.6.0"
    }
  }
}

# Authenticates with UPSTASH_EMAIL + UPSTASH_API_KEY environment variables.
provider "upstash" {}

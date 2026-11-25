terraform {
  required_version = ">= 1.10.0"

  required_providers {
    cloudflare = {
      source  = "cloudflare/cloudflare"
      version = "~> 5.0"
    }
  }
}

# Authenticates with the CLOUDFLARE_API_TOKEN environment variable
# (token needs Account > Workers R2 Storage: Edit).
provider "cloudflare" {}

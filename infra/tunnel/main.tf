terraform {
  required_version = ">= 1.10.0"

  required_providers {
    cloudflare = {
      source  = "cloudflare/cloudflare"
      version = "5.29.0"
    }
  }
}

variable "cloudflare_account_id" {
  description = "Cloudflare account that owns the DNS zone and Tunnel."
  type        = string
}

locals {
  domain   = "lakshaygoyal.in"
  hostname = "exness.${local.domain}"
}

resource "cloudflare_zone" "site" {
  account = { id = var.cloudflare_account_id }
  name    = local.domain
  type    = "full"

  lifecycle {
    prevent_destroy = true
  }
}

resource "cloudflare_zero_trust_tunnel_cloudflared" "exness" {
  account_id = var.cloudflare_account_id
  name       = "exness"
  config_src = "cloudflare"
}

resource "cloudflare_zero_trust_tunnel_cloudflared_config" "exness" {
  account_id = var.cloudflare_account_id
  tunnel_id  = cloudflare_zero_trust_tunnel_cloudflared.exness.id
  config = {
    ingress = [
      { hostname = local.hostname, service = "http://web:3001" },
      { service = "http_status:404" }
    ]
  }
}

resource "cloudflare_dns_record" "exness" {
  zone_id = cloudflare_zone.site.id
  name    = local.hostname
  type    = "CNAME"
  content = "${cloudflare_zero_trust_tunnel_cloudflared.exness.id}.cfargotunnel.com"
  proxied = true
  ttl     = 1
}

output "tunnel_id" {
  value = cloudflare_zero_trust_tunnel_cloudflared.exness.id
}

output "public_url" {
  description = "Public HTTPS origin served by this Tunnel."
  value       = "https://${local.hostname}"
}

output "zone_id" {
  value = cloudflare_zone.site.id
}

output "nameservers" {
  value = cloudflare_zone.site.name_servers
}

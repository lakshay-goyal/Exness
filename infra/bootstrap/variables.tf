variable "cloudflare_account_id" {
  description = "Cloudflare account ID (dashboard sidebar → Account ID)."
  type        = string
}

variable "project_name" {
  description = "Prefix for created resources."
  type        = string
  default     = "exness"
}

variable "state_bucket_location" {
  description = "R2 location hint for the state bucket (wnam, enam, weur, eeur, apac, oc)."
  type        = string
  default     = "apac"
}

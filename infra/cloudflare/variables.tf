variable "project_name" {
  description = "Prefix for created resources."
  type        = string
  default     = "exness"
}

variable "upstash_primary_region" {
  description = "Upstash primary region. Keep it near Convex (us-east-1) and the engine container."
  type        = string
  default     = "us-east-1"
}

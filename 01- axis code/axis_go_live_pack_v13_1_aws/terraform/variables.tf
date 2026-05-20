variable "project"        { type = string  default = "axis-hr" }
variable "aws_region"     { type = string  default = "me-central-1" }
variable "domain_name"    { type = string  description = "Root domain, e.g. example.com" }
variable "zone_id"        { type = string  description = "Route53 hosted zone ID for the domain" }
variable "subdomain"      { type = string  default = "axis" }
variable "vpc_cidr"       { type = string  default = "10.42.0.0/16" }
variable "public_subnets" { type = list(string) default = ["10.42.0.0/24","10.42.1.0/24"] }
variable "private_subnets"{ type = list(string) default = ["10.42.10.0/24","10.42.11.0/24"] }
variable "desired_count"  { type = number default = 2 }

# Containers
variable "image_copilot"  { type = string  description = "ECR image for ai-copilot service" }
variable "image_market"   { type = string  description = "ECR image for marketplace-pro service" }

# OpenAI model config
variable "openai_model"   { type = string  default = "gpt-4o-mini" }
variable "stt_model"      { type = string  default = "gpt-4o-transcribe" }

# SSL
variable "acm_alternative_names" { type = list(string) default = [] }

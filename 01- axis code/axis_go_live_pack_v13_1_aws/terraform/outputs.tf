output "route53_record_fqdn" {
  value = "${var.subdomain}.${var.domain_name}"
}

# Axis HR — Qiwa + WPS + GOSI Patch v13.2

## What this adds
- **ECS/ALB**: qiwa-bridge-api (8005) + ALB rule `/qiwa*`
- **Prometheus**: scrape jobs for cloudwatch-exporter + qiwa-bridge-api
- **CloudWatch Exporter**: Helm values with ALB/ECS metrics
- **Grafana**: provisioning (datasource + Axis KPIs dashboard)
- **GOSI (التأمينات الاجتماعية)**: CSV generators for monthly contribution & wage modifications (for portal/System-to-System integration later).

## Helm install (example)
helm repo add prometheus-community https://prometheus-community.github.io/helm-charts
helm install cloudwatch-exporter prometheus-community/prometheus-cloudwatch-exporter -n monitoring -f monitoring/cloudwatch-exporter/helm_values.yaml

## Prometheus
Merge `monitoring/prometheus/prometheus_scrape_patch.yml` with your `prometheus.yml`.

## Terraform
Apply `terraform/patch_*` to your stack and set `image_qiwa` to your ECR image.

## References
- Qiwa Employment Contracts / Contract Management — official services.
- Wage Protection Program (HRSD) & wage file upload service.
- GOSI Online — E-services channels incl. System-to-System Integration.
- CloudWatch Exporter (official) & Prometheus exporters list.
- Grafana provisioning docs.

# Axis HR + Axis AI — v10 (Luxury)

## Quick Start
1) Fill `infra/.env.prod` (ACME_EMAIL, API_HOST, AI_HOST, SMTP/Slack, ATTRITION_ALERT_THRESHOLD).
2) `docker compose -f infra/docker-compose.prod.yml up -d --build`
3) Train model: POST /train/attrition ; Predict/Explain; Feature upsert/get.

## Blue/Green (Traefik WRR)
Use `scripts/deploy-bluegreen.sh` to shift 100% traffic to green. Weighted Round Robin is supported for multi-service balancing.

## MinIO OIDC
Set MINIO_IDENTITY_OPENID_* envs to integrate with Keycloak (SSO).

## Grafana Provisioning
Dashboards JSON are auto-loaded from `infra/grafana/dashboards` using file provider.

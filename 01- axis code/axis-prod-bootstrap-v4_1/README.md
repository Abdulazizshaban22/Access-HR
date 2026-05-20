# Axis HR v4.1 — Production Bootstrap (Docker Compose + Traefik + OTEL)

## What is this?
A ready-to-run production scaffold for Axis HR v4.1, using Docker Compose with Traefik (automatic HTTPS via Let's Encrypt), PostgreSQL, Redis, and OpenTelemetry Collector.

## Files
- `docker-compose.yml` — services: traefik, db, redis, axis-api, axis-web, axis-ai, otel-collector
- `.env.example` — domains, email, DB creds, Whisper options
- `traefik/` — ACME storage folder
- `otel/otel-collector-config.yaml` — simple OTLP receiver + logging exporter
- `systemd/axis-compose.service` — optional unit to auto-start at boot
- `bootstrap-prod.sh` — installer for Docker & launcher for Compose

## Prereqs
- Ubuntu 22.04/24.04 with public DNS records pointing to your server (`A/AAAA` for WEB/API/AI).
- Upload **both**: this package and your `axis-hr-monorepo-v4_1.zip`.

## Quick Start
```bash
# On your server (as root)
apt-get update && apt-get install -y unzip
mkdir -p /tmp/axis && cd /tmp/axis
# Upload axis-prod-bootstrap-v4_1.zip and axis-hr-monorepo-v4_1.zip here, then:
unzip axis-prod-bootstrap-v4_1.zip -d /tmp/axis
cp -r /tmp/axis /opt/axis

# Edit /opt/axis/.env (set WEB_DOMAIN, API_DOMAIN, AI_DOMAIN, LE_EMAIL, POSTGRES_PASSWORD)
sudo bash /opt/axis/bootstrap-prod.sh
# The script installs Docker Engine + Compose plugin, builds images, runs containers,
# runs Prisma migrations (best-effort), and installs a systemd unit.
```

## Notes
- Traefik provisions TLS automatically using ACME HTTP-01 challenge.
- Ensure 80/443 are open from the Internet and DNS points at the host.
- To update: `docker compose pull && docker compose build && systemctl restart axis-compose` or re-run the script.

## Links
- Docker Engine (Ubuntu): https://docs.docker.com/engine/install/ubuntu/
- Docker Compose plugin (Linux): https://docs.docker.com/compose/install/linux/
- Traefik ACME (HTTP-01): https://doc.traefik.io/traefik/v2.2/user-guides/docker-compose/acme-http/
- OpenTelemetry Collector Quick Start: https://opentelemetry.io/docs/collector/quick-start/

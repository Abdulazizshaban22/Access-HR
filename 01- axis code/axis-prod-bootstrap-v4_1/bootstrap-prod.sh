#!/usr/bin/env bash
set -euo pipefail

echo "==> Axis HR v4.1 — Production Bootstrap (Ubuntu 22.04/24.04)"
if [[ $EUID -ne 0 ]]; then echo "Please run as root (sudo)."; exit 1; fi

# 1) Install Docker Engine & Compose plugin (official)
apt-get update
apt-get install -y ca-certificates curl gnupg lsb-release
install -m 0755 -d /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | gpg --dearmor -o /etc/apt/keyrings/docker.gpg
chmod a+r /etc/apt/keyrings/docker.gpg
echo   "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu   $(. /etc/os-release && echo $VERSION_CODENAME) stable" |   tee /etc/apt/sources.list.d/docker.list > /dev/null
apt-get update
apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
systemctl enable --now docker

# 2) Prepare directory
mkdir -p /opt/axis/traefik/letsencrypt /opt/axis/otel
cd /opt/axis
if [[ ! -f .env ]]; then
  echo "Copying .env.example -> .env ..."
  cp /tmp/axis/.env.example .env || cp $(pwd)/.env.example .env || true
fi

# 3) Place compose & config (from extracted package in /tmp/axis or current dir)
if [[ -d /tmp/axis ]]; then
  cp -n /tmp/axis/docker-compose.yml ./docker-compose.yml || true
  cp -n /tmp/axis/.env.example ./.env.example || true
  cp -n /tmp/axis/traefik/* ./traefik/ || true
  cp -n /tmp/axis/otel/* ./otel/ || true
fi

# 4) Init Traefik ACME store
touch /opt/axis/traefik/letsencrypt/acme.json
chmod 600 /opt/axis/traefik/letsencrypt/acme.json

# 5) Expect the monorepo at ./axis-hr-monorepo-v4_1 (upload your zip & unzip here)
if [[ ! -d ./axis-hr-monorepo-v4_1 ]]; then
  echo ">> Please upload axis-hr-monorepo-v4_1.zip to /opt/axis and unzip: unzip axis-hr-monorepo-v4_1.zip"
  echo "Aborting to let you place the monorepo."
  exit 1
fi

# 6) Build & start
docker compose build
docker compose up -d

echo "==> Waiting 10s for Postgres to be healthy ..."
sleep 10

# 7) Run DB migrations (best-effort)
set +e
docker compose exec -T axis-api npx prisma migrate deploy || true
docker compose exec -T axis-api node dist/src/prisma/migrate.js || true
set -e

# 8) Install systemd unit
cat >/etc/systemd/system/axis-compose.service <<'UNIT'
[Unit]
Description=Axis HR v4.1 (Docker Compose)
After=network-online.target docker.service
Requires=docker.service

[Service]
Type=oneshot
WorkingDirectory=/opt/axis
Environment="COMPOSE_PROJECT_NAME=axis"
RemainAfterExit=true
ExecStart=/usr/bin/docker compose up -d --remove-orphans
ExecStop=/usr/bin/docker compose down
TimeoutStartSec=0

[Install]
WantedBy=multi-user.target
UNIT

systemctl daemon-reload
systemctl enable axis-compose.service
systemctl start axis-compose.service

echo "==> Done. Point your DNS to this host:"
echo "    WEB: ${WEB_DOMAIN}, API: ${API_DOMAIN}, AI: ${AI_DOMAIN}"
echo "    TLS will be provisioned automatically by Traefik/Let's Encrypt on first visit."


#!/usr/bin/env bash
set -euo pipefail
STACK=${1:-prod}
SERVICE=${2:-api}
BLUE=${SERVICE}-blue
GREEN=${SERVICE}-green

echo "[Axis] Building ${GREEN} ..."
docker compose -f infra/docker-compose.prod.yml build ${GREEN}
echo "[Axis] Starting ${GREEN} ..."
docker compose -f infra/docker-compose.prod.yml up -d ${GREEN}

echo "[Axis] Switching Traefik weight: ${GREEN}=100, ${BLUE}=0"
docker compose -f infra/docker-compose.prod.yml up -d reverse-proxy

echo "[Axis] Draining ${BLUE} ..."
docker compose -f infra/docker-compose.prod.yml stop ${BLUE}
echo "[Axis] Done."

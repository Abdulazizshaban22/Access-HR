#!/usr/bin/env bash
set -euo pipefail
SERVICE=${1:-api}
BLUE=${SERVICE}-blue
GREEN=${SERVICE}-green
echo "[Axis] Building ${GREEN} ..."
docker compose -f infra/docker-compose.prod.yml build ${GREEN}
echo "[Axis] Starting ${GREEN} ..."
docker compose -f infra/docker-compose.prod.yml up -d ${GREEN}
echo "[Axis] Switching traffic to ${GREEN} (100%)"
docker compose -f infra/docker-compose.prod.yml up -d reverse-proxy
echo "[Axis] Stopping ${BLUE} ..."
docker compose -f infra/docker-compose.prod.yml stop ${BLUE} || true
echo "[Axis] Done."

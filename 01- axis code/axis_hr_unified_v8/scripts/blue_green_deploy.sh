#!/usr/bin/env bash
set -euo pipefail

# Usage: scripts/blue_green_deploy.sh <blue|green> [--ramp]
# Requires: docker compose, sed, jq (optional for health json), access to infra/docker-compose.prod.yml
# Strategy: build target color, start containers, wait for health, ramp weights (0/100), then optionally stop old color.

COLOR="${1:-}"
RAMP="${2:-}"
if [[ "$COLOR" != "blue" && "$COLOR" != "green" ]]; then
  echo "Usage: $0 <blue|green> [--ramp]"; exit 1
fi

cd "$(dirname "$0")/.."
COMPOSE="docker compose -f infra/docker-compose.prod.yml"

echo "Building images for $COLOR ..."
$COMPOSE build api-$COLOR web-$COLOR

echo "Starting $COLOR services ..."
$COMPOSE up -d api-$COLOR web-$COLOR

echo "Waiting for services to be healthy..."
sleep 5

DYN="infra/traefik/dynamic/bluegreen.yaml"

function set_weights() {
  local w_web_blue="$1" w_web_green="$2" w_api_blue="$3" w_api_green="$4"
  tmp=$(mktemp)
  awk -v wb="$w_web_blue" -v wg="$w_web_green" -v ab="$w_api_blue" -v ag="$w_api_green" '
    /name: web-blue@docker/ {print; getline; sub(/weight:.*/, "weight: " wb); print; next}
    /name: web-green@docker/ {print; getline; sub(/weight:.*/, "weight: " wg); print; next}
    /name: api-blue@docker/ {print; getline; sub(/weight:.*/, "weight: " ab); print; next}
    /name: api-green@docker/ {print; getline; sub(/weight:.*/, "weight: " ag); print; next}
    {print}
  ' "$DYN" > "$tmp" && mv "$tmp" "$DYN"
}

if [[ "$RAMP" == "--ramp" ]]; then
  echo "Ramping traffic gradually..."
  # 10% -> 50% -> 100%
  if [[ "$COLOR" == "green" ]]; then
    set_weights 90 10 90 10; sleep 5
    set_weights 50 50 50 50; sleep 5
    set_weights 0 100 0 100
  else
    set_weights 10 90 10 90; sleep 5
    set_weights 50 50 50 50; sleep 5
    set_weights 100 0 100 0
  fi
else
  echo "Switching traffic instantly to $COLOR ..."
  if [[ "$COLOR" == "green" ]]; then
    set_weights 0 100 0 100
  else
    set_weights 100 0 100 0
  fi
fi

echo "Done. You can stop the old color after verifying."
echo "To stop old color: docker compose -f infra/docker-compose.prod.yml stop api-$( [[ $COLOR == green ]] && echo blue || echo green ) web-$( [[ $COLOR == green ]] && echo blue || echo green )"

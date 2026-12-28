#!/usr/bin/env bash
set -euo pipefail

# Automated rollback helper for Docker Compose / Swarm deployments.
# Usage: ./scripts/rollback.sh [service_name]

SERVICE_NAME="${1:-api}"
HEALTH_URL="${HEALTH_URL:-http://127.0.0.1/api/health}"

echo "Checking health of ${SERVICE_NAME} at ${HEALTH_URL} ..."
if curl -fsS --max-time 5 "$HEALTH_URL" > /dev/null; then
  echo "Service is healthy. No rollback required."
  exit 0
fi

echo "Health check failed! Initiating rollback for ${SERVICE_NAME} ..."
docker service rollback "$SERVICE_NAME" 2>/dev/null || docker compose up -d --no-deps --force-recreate "$SERVICE_NAME"
echo "Rollback triggered for ${SERVICE_NAME}."

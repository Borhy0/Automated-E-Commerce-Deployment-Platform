#!/bin/sh
set -e

TARGET_TAG="${1:-latest}"

echo "=========================================================="
echo "⚡ INITIATING PLATFORM AUTOMATED ROLLBACK"
echo "Target Tag / Version: ${TARGET_TAG}"
echo "=========================================================="

if [ -f .last_stable_tag ]; then
  STABLE_TAG=$(cat .last_stable_tag | tr -d '\r\n')
  if [ -n "${STABLE_TAG}" ]; then
    echo "Found recorded stable version: ${STABLE_TAG}"
    TARGET_TAG="${STABLE_TAG}"
  fi
fi

echo "==> Rolling back containers to ${TARGET_TAG}..."
export IMAGE_TAG="${TARGET_TAG}"

if command -v docker > /dev/null 2>&1; then
  echo "==> Pulling target rollback images..."
  docker compose pull || true

  echo "==> Restarting services with rollback tag..."
  docker compose up -d --remove-orphans

  echo "==> Verifying system recovery..."
  sleep 5
  if curl -s -f http://localhost/health > /dev/null; then
    echo "✅ Rollback completed successfully. System is healthy!"
    exit 0
  else
    echo "⚠️ Warning: Health check did not immediately respond 200. Check logs via 'docker compose logs'."
    exit 1
  fi
fi

echo "Docker not found in path. If running on Kubernetes, execute:"
echo "kubectl rollout undo deployment/backend-deployment -n ecommerce-prod"
echo "kubectl rollout undo deployment/frontend-deployment -n ecommerce-prod"

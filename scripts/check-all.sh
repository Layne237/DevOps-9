#!/usr/bin/env bash
# Runs the same checks as CI for every app (or only the ones given as arguments).
# Usage: ./scripts/check-all.sh                 # everything
#        ./scripts/check-all.sh product-service frontend
set -uo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
NODE_APPS=(auth-service product-service order-service notification-service ussd-service feedback-service admin-service)
TARGETS=("$@"); [ ${#TARGETS[@]} -eq 0 ] && TARGETS=("${NODE_APPS[@]}" ocr-service frontend)
FAILED=()

for t in "${TARGETS[@]}"; do
  echo "==================== $t"
  if [ "$t" = "frontend" ]; then dir="$ROOT/frontend"; else dir="$ROOT/services/$t"; fi
  if [ "$t" = "ocr-service" ]; then
    (cd "$dir" && ruff check . && ruff format --check . && pytest -q) || FAILED+=("$t")
  else
    (cd "$dir" && npm ci --silent && npm run lint && npm run format:check && \
      { [ "$t" = "frontend" ] && npm test || npm run test:cov; } && npm run build) || FAILED+=("$t")
  fi
done

echo; if [ ${#FAILED[@]} -eq 0 ]; then echo "All checks passed."; else echo "FAILED: ${FAILED[*]}"; exit 1; fi

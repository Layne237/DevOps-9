#!/usr/bin/env bash
# Gateway smoke test: starts the gateway image next to a stub of every upstream service on a
# private Docker network, then checks auth, header handling and rate limits with curl.
#
#   services/api-gateway/test/smoke.sh <gateway-image>          (CI: "$IMAGE:ci")
#   docker build -t gw services/api-gateway && services/api-gateway/test/smoke.sh gw
set -euo pipefail

IMAGE="${1:?usage: smoke.sh <gateway-image>}"
STUB_IMAGE="${STUB_IMAGE:-nginx:1.31.10-alpine}"
DIR="$(cd "$(dirname "$0")" && pwd)"
NET="gw-smoke-$$"
PORT="${PORT:-18080}"
BASE="http://localhost:$PORT"

cleanup() {
  docker rm -f "$NET-gw" "$NET-stub" >/dev/null 2>&1 || true
  docker network rm "$NET" >/dev/null 2>&1 || true
}
trap cleanup EXIT

docker network create "$NET" >/dev/null
docker run -d --name "$NET-stub" --network "$NET" \
  --network-alias auth-service --network-alias product-service --network-alias order-service \
  --network-alias notification-service --network-alias ussd-service --network-alias feedback-service \
  --network-alias admin-service --network-alias ocr-service --network-alias frontend \
  -v "$DIR/stub-upstreams.conf:/etc/nginx/nginx.conf:ro" "$STUB_IMAGE" >/dev/null
docker run -d --name "$NET-gw" --network "$NET" -p "$PORT:8080" "$IMAGE" >/dev/null

for _ in $(seq 1 50); do curl -sf "$BASE/health" >/dev/null && break; sleep 0.2; done

FAILED=0
# check <description> <expected status> <expected body fragment or ""> <curl args...>
check() {
  local desc="$1" want_status="$2" want_body="$3"; shift 3
  local out status body
  out="$(curl -s -w $'\n%{http_code}' "$@")"
  status="${out##*$'\n'}"; body="${out%$'\n'*}"
  if [[ "$status" == "$want_status" && "$body" == *"$want_body"* ]]; then
    echo "ok   $desc"
  else
    echo "FAIL $desc: got $status $body (want $want_status, body containing '$want_body')"
    FAILED=1
  fi
}

TOKEN=(-H "Authorization: Bearer valid-token")

check "health is public"                       200 '"status":"ok"'                  "$BASE/health"
check "protected route without token -> 401"   401 '"code":"TOKEN_MISSING"'         "$BASE/api/orders/"
check "protected route, bad token -> 401"      401 '"code":"TOKEN_INVALID"'         -H "Authorization: Bearer nope" "$BASE/api/orders/"
check "suspended user -> 403"                  403 '"code":"ACCOUNT_SUSPENDED"'     -H "Authorization: Bearer suspended-token" "$BASE/api/orders/"
check "valid token reaches the service"        200 '"userId":"u-1"'                 "${TOKEN[@]}" "$BASE/api/orders/42"
check "X-User-Role and X-User-Phone forwarded" 200 '"role":"SELLER","phone":"+237670000001"' "${TOKEN[@]}" "$BASE/api/users/me"
check "/api prefix stripped"                   200 '"path":"/orders/42"'            "${TOKEN[@]}" "$BASE/api/orders/42"
check "client X-User-* stripped (protected)"   200 '"userId":"u-1","role":"SELLER"' "${TOKEN[@]}" -H "X-User-Id: hacker" -H "X-User-Role: ADMIN" "$BASE/api/orders/"
check "client X-User-* stripped (public)"      200 '"userId":"","role":"","phone":""' -H "X-User-Id: hacker" -H "X-User-Role: ADMIN" "$BASE/api/ussd/callback"
check "GET products is public"                 200 '"path":"/products"'             "$BASE/api/products"
check "GET prices is public"                   200 '"path":"/prices/maize"'         "$BASE/api/prices/maize"
check "GET products with token keeps user"     200 '"userId":"u-1"'                 "${TOKEN[@]}" "$BASE/api/products/7"
check "POST products without token -> 401"     401 '"code":"TOKEN_MISSING"'         -X POST "$BASE/api/products"
check "POST products with token"               200 '"method":"POST"'                "${TOKEN[@]}" -X POST "$BASE/api/products"
check "SMS callback is public"                 200 '"path":"/sms/inbound"'          -X POST "$BASE/api/sms/inbound"
check "auth refresh is public"                 200 '"path":"/auth/refresh"'         -X POST "$BASE/api/auth/refresh"
check "feedback is protected"                 401 '"code":"TOKEN_MISSING"'         -X POST "$BASE/api/feedback/ratings"
check "feedback reaches feedback-service"      200 '"port":"3006"'                  "${TOKEN[@]}" -X POST "$BASE/api/feedback/ratings"
check "admin is protected"                     401 '"code":"TOKEN_MISSING"'         "$BASE/api/admin/stats"
check "unknown /api route -> JSON 404"         404 '"code":"NOT_FOUND"'             "$BASE/api/nothing"
check "web app is public"                      200 '"port":"80"'                    "$BASE/"

# Login limit: 5 r/min per IP with burst 3 -> the 5th request in a row is refused.
statuses=""
for _ in 1 2 3 4 5 6; do
  statuses+="$(curl -s -o /dev/null -w '%{http_code} ' -X POST "$BASE/api/auth/login")"
done
if [[ "$statuses" == "200 200 200 200 429 429 " ]]; then echo "ok   login rate limit ($statuses)"
else echo "FAIL login rate limit: got '$statuses', want '200 200 200 200 429 429 '"; FAILED=1; fi
check "429 has a JSON error body"              429 '"code":"TOO_MANY_REQUESTS"'     -X POST "$BASE/api/auth/register"
check "OTP shares the auth limit"              429 '"code":"TOO_MANY_REQUESTS"'     -X POST "$BASE/api/auth/otp/verify"
check "refresh is not in the auth limit"       200 '"path":"/auth/refresh"'         -X POST "$BASE/api/auth/refresh"

if [[ "$FAILED" != 0 ]]; then
  echo "--- gateway logs"; docker logs "$NET-gw" 2>&1 | tail -30
  exit 1
fi
echo "gateway smoke test passed"

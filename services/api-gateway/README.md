# api-gateway

| | |
|---|---|
| Owner | **SONG MARTIN ARIEL EUDES** (`song`) |
| Port | 8080 |
| Stack | NGINX |

Routes `/api/<resource>/...` to the owning service (see `nginx.conf`), strips the `/api` prefix, and serves the web app on `/`.
Upload limit: 10 MB.

## Authentication (FR-A02, #3)
Every route is **protected by default**: `auth_request` calls `auth-service` `GET /auth/verify` with the client's
`Authorization: Bearer <token>`. Public routes opt out explicitly. A new location is therefore protected unless someone
deliberately makes it public.

- Valid token of an active, verified user: the request goes through with `X-User-Id`, `X-User-Role` (`SELLER|BUYER|ADMIN`)
  and `X-User-Phone` added. **Upstream services trust only these headers.** The gateway always overwrites them, so a client
  can't send its own (an empty value removes the header on public routes).
- No token or a bad one: `401` with `{"error":{"code":"TOKEN_MISSING|TOKEN_INVALID",...}}`.
- Suspended or unverified user: `403` with `ACCOUNT_SUSPENDED|ACCOUNT_NOT_VERIFIED`. This applies on the next request, because auth-service checks the user's status.
- auth-service down: `503 SERVICE_UNAVAILABLE`.

| Route | Access | Upstream |
|---|---|---|
| `GET /health` | public | gateway |
| `/api/auth/*` | public (login, register, `otp/*` also have the strict rate limit) | auth-service |
| `GET`/`HEAD /api/products*`, `/api/prices*` | public without a token; if a token is sent it must be valid | product-service |
| other methods on `/api/products*`, `/api/prices*` | **protected** | product-service |
| `/api/ussd/*`, `/api/sms/*` | public (Africa's Talking callbacks) | ussd-service |
| `/` (web app) | public | frontend |
| `/api/users/*` | **protected** | auth-service |
| `/api/orders/*` | **protected** | order-service |
| `/api/notifications/*`, `/api/support/*` | **protected** | notification-service |
| `/api/feedback/*`, `/api/reviews/*`, `/api/sellers/*` | **protected** | feedback-service |
| `/api/admin/*` | **protected** (role checks stay in admin-service) | admin-service |
| `/api/ocr/*` | **protected** | ocr-service |
| any other `/api/*` | JSON 404 | — |

## Rate limits (per client IP)
| Zone | Routes | Limit | When exceeded |
|---|---|---|---|
| `api` | everything | 20 req/s, burst 40 | `429 TOO_MANY_REQUESTS` (JSON, `Retry-After: 60`) |
| `auth` | `/api/auth/login`, `/api/auth/register`, `/api/auth/otp/*` | 5 req/min, burst 3 (on top of `api`) | same |

## Check and test
```bash
# config syntax
docker run --rm --add-host auth-service:127.0.0.1 -v $PWD/nginx.conf:/etc/nginx/nginx.conf:ro nginx:1.31.10-alpine nginx -t
# smoke test: builds nothing itself; runs the image next to stub upstreams (test/stub-upstreams.conf)
docker build -t gw . && ./test/smoke.sh gw
```
CI (`ci-gateway.yml`) runs `nginx -t`, builds the image, runs `test/smoke.sh`, then runs the Trivy scan.

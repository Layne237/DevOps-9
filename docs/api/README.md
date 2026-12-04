# API conventions

- Public base URL: `https://<host>/api/...` through the gateway (`services/api-gateway/nginx.conf`).
- JSON only; dates in ISO 8601 UTC; money as integer `priceFcfa`; phone numbers in E.164 (`+2376XXXXXXXX`).
- Auth: `Authorization: Bearer <JWT>` (issued by auth-service, see `auth-service.md`). Roles (JWT claim `role`): `SELLER`, `BUYER`, `ADMIN`.
  The gateway checks the token (see below). Services **don't** verify JWTs themselves: they read the caller from
  `X-User-Id`, `X-User-Role` and `X-User-Phone`, which only the gateway sets. Role checks (e.g. admin-only) stay in each service.
- Errors: `{ "error": { "code": "PRODUCT_NOT_FOUND", "message": "..." } }` with the right HTTP status.
- Pagination: `?page=1&limit=20` → `{ items, page, limit, total }`.
- Each NestJS service publishes Swagger at `/docs` once `@nestjs/swagger` is added (week 1 task).

One file per service in this folder (`<service>.md`) lists its endpoints, request and response examples.

## Public and protected routes (gateway)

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

Errors added by the gateway: `401 TOKEN_MISSING|TOKEN_INVALID`, `403 ACCOUNT_SUSPENDED|ACCOUNT_NOT_VERIFIED`,
`429 TOO_MANY_REQUESTS` (login/register/OTP: about 5 per minute per IP), `503 SERVICE_UNAVAILABLE`.
Details: `services/api-gateway/README.md`.

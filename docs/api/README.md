# API conventions

- Public base URL: `https://<host>/api/...` through the gateway (`services/api-gateway/nginx.conf`).
- JSON only; dates in ISO 8601 UTC; money as integer `priceFcfa`; phone numbers in E.164 (`+2376XXXXXXXX`).
- Auth: `Authorization: Bearer <JWT>` (issued by auth-service, see `auth-service.md`). Roles (JWT claim `role`): `SELLER`, `BUYER`, `ADMIN`.
  Behind the gateway, services receive the caller as `X-User-Id` / `X-User-Role` headers.
- Errors: `{ "error": { "code": "PRODUCT_NOT_FOUND", "message": "..." } }` with the right HTTP status.
- Pagination: `?page=1&limit=20` → `{ items, page, limit, total }`.
- Each NestJS service publishes Swagger at `/docs` once `@nestjs/swagger` is added (week 1 task).

One file per service in this folder (`<service>.md`) lists its endpoints, request and response examples.

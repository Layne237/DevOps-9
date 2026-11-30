# auth-service

| | |
|---|---|
| Owner | **SONG MARTIN ARIEL EUDES** (`song`) |
| Port | 3001 |
| Database | auth_db |
| Requirements | FR-A01, FR-A02, FR-A03, FR-AD01 (suspend/reactivate) |
| Stitch screens | Onboarding, Login, Sign up, OTP verification |
| Events | Publishes user.registered, user.verified, user.suspended |

## Endpoints to build
- `POST /auth/register`
- `POST /auth/otp/verify`
- `POST /auth/otp/resend`
- `POST /auth/login`
- `POST /auth/refresh`
- `POST /auth/logout`
- `GET /auth/verify` (used by the gateway `auth_request`)
- `GET /users/me`
- `PATCH /users/me`
- `GET /users/:id`

Every service also exposes `GET /health` and `GET /metrics` (already done).

## Data owned
Users, roles, sessions/refresh tokens, OTP codes. No other service reads this database directly: other services call the API or listen to events.

## Run locally
```bash
npm install
cp .env.example .env
npm run dev          # watch mode on port 3001
npm test             # unit + e2e tests
npm run lint
```

## Definition of done for a feature
- Endpoint + validation + unit/e2e test (coverage stays >= 60%)
- OpenAPI notes updated in `docs/api/auth-service.md`
- Events documented in `docs/events.md` if added or changed
- CI green on the pull request, reviewed by one teammate

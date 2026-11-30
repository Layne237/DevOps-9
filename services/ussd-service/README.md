# ussd-service

| | |
|---|---|
| Owner | **ATANGA KING DAVID** (`atanga`) |
| Port | 3005 |
| Database | none (Redis sessions) |
| Requirements | FR-U01 |
| Stitch screens | USSD flow (feature phone mockup) |
| Events | Calls auth-service, product-service and order-service over REST |

## Endpoints to build
- `POST /ussd/callback (Africa's Talking)`
- `POST /sms/inbound`

Every service also exposes `GET /health` and `GET /metrics` (already done).

## Data owned
USSD session state in Redis (TTL 180 s). No other service reads this database directly: other services call the API or listen to events.

## Run locally
```bash
npm install
cp .env.example .env
npm run dev          # watch mode on port 3005
npm test             # unit + e2e tests
npm run lint
```

## Definition of done for a feature
- Endpoint + validation + unit/e2e test (coverage stays >= 60%)
- OpenAPI notes updated in `docs/api/ussd-service.md`
- Events documented in `docs/events.md` if added or changed
- CI green on the pull request, reviewed by one teammate

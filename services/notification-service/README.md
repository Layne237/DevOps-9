# notification-service

| | |
|---|---|
| Owner | **HERMINE** (`hermine`) |
| Port | 3004 |
| Database | notification_db |
| Requirements | FR-B03, FR-B06, FR-U02 |
| Stitch screens | Notifications, Help and support |
| Events | Consumes user.registered, order.created, order.status_changed, review.created |

## Endpoints to build
- `GET /notifications`
- `PATCH /notifications/:id/read`
- `POST /support/messages`
- `POST /internal/sms (internal only)`

Every service also exposes `GET /health` and `GET /metrics` (already done).

## Data owned
Notifications, SMS log, support messages. No other service reads this database directly: other services call the API or listen to events.

## Run locally
```bash
npm install
cp .env.example .env
npx prisma migrate dev   # create/update the local database (needs `docker compose up -d postgres`)
npm run dev          # watch mode on port 3004
npm test             # unit + e2e tests
npm run lint
```

## Definition of done for a feature
- Endpoint + validation + unit/e2e test (coverage stays >= 60%)
- OpenAPI notes updated in `docs/api/notification-service.md`
- Events documented in `docs/events.md` if added or changed
- CI green on the pull request, reviewed by one teammate

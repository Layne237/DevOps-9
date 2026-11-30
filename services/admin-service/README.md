# admin-service

| | |
|---|---|
| Owner | **SONG MARTIN ARIEL EUDES** (`song`) |
| Port | 3007 |
| Database | admin_db |
| Requirements | FR-AD01, FR-AD02, FR-AD03 |
| Stitch screens | Admin dashboard, Admin users management and verification, Admin content moderation queue |
| Events | Consumes every domain event to build statistics and the moderation queue |

## Endpoints to build
- `GET /admin/stats`
- `GET /admin/users`
- `PATCH /admin/users/:id/verify`
- `PATCH /admin/users/:id/suspend`
- `GET /admin/moderation`
- `PATCH /admin/moderation/:id`

Every service also exposes `GET /health` and `GET /metrics` (already done).

## Data owned
Read models: daily stats, moderation queue. No other service reads this database directly: other services call the API or listen to events.

## Run locally
```bash
npm install
cp .env.example .env
npm run dev          # watch mode on port 3007
npm test             # unit + e2e tests
npm run lint
```

## Definition of done for a feature
- Endpoint + validation + unit/e2e test (coverage stays >= 60%)
- OpenAPI notes updated in `docs/api/admin-service.md`
- Events documented in `docs/events.md` if added or changed
- CI green on the pull request, reviewed by one teammate

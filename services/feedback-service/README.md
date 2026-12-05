# feedback-service

| | |
|---|---|
| Owner | **HERMINE** (`hermine`) |
| Port | 3006 |
| Database | feedback_db |
| Requirements | FR-B05, FR-AD03 (reviews) |
| Stitch screens | Rating sheet (`frontend/src/features/feedback`, opened from KEGNE's My orders History tab), reviews block on Product detail |
| Events | Consumes order.status_changed (opens rating after delivery); publishes review.created, content.reported |

## Endpoints to build
- `POST /feedback/ratings` — buyer rates a delivered order (gateway: `POST /api/feedback/ratings`, protected); publishes `review.created`
- `GET /reviews?sellerId=`
- `GET /sellers/:id/rating`
- `POST /reports`

Every service also exposes `GET /health` and `GET /metrics` (already done).

## Data owned
Reviews, ratings, reports. No other service reads this database directly: other services call the API or listen to events.

## Run locally
```bash
npm install
cp .env.example .env
npx prisma migrate dev   # create/update the local database
npm run dev          # watch mode on port 3006
npm test             # unit + e2e tests
npm run lint
```

## Definition of done for a feature
- Endpoint + validation + unit/e2e test (coverage stays >= 60%)
- OpenAPI notes updated in `docs/api/feedback-service.md`
- Events documented in `docs/events.md` if added or changed
- CI green on the pull request, reviewed by one teammate

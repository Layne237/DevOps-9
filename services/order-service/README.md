# order-service

| | |
|---|---|
| Owner | **KEGNE MELVINE** (`kegne`) |
| Port | 3003 |
| Database | order_db |
| Requirements | FR-B04, FR-S05, FR-S06 |
| Stitch screens | Place order, Order confirmation, My orders (deliveries), Seller dashboard stats (screen still to design) |
| Events | Publishes order.created, order.status_changed |

## Endpoints
- `POST /orders`
- `GET /orders (buyer or seller view)`
- `GET /orders/:id`
- `PATCH /orders/:id/status`
- `GET /orders/stats/seller`

Status flow: `PENDING → CONFIRMED → IN_TRANSIT → DELIVERED`, plus `CANCELLED` (see
`docs/api/order-service.md`). Every service also exposes `GET /health` and `GET /metrics`.

Database: PostgreSQL + Prisma (`prisma/schema.prisma`, migrations in `prisma/migrations/`).
The container runs `prisma migrate deploy` on start (`npm run start:prod`).

## Data owned
Orders, order items, status history. No other service reads this database directly: other services call the API or listen to events.

## Run locally
```bash
npm install
cp .env.example .env
npm run dev          # watch mode on port 3003
npm test             # unit + e2e tests
npm run lint
```

## Definition of done for a feature
- Endpoint + validation + unit/e2e test (coverage stays >= 60%)
- OpenAPI notes updated in `docs/api/order-service.md`
- Events documented in `docs/events.md` if added or changed
- CI green on the pull request, reviewed by one teammate

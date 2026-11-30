# product-service

| | |
|---|---|
| Owner | **ATANGA KING DAVID** (`atanga`) |
| Port | 3002 |
| Database | product_db |
| Requirements | FR-S01, FR-S02, FR-S03, FR-B01, FR-B02, FR-B07 |
| Stitch screens | Marketplace home, Search results and filters, Product detail (x2), Add product (x2), Seller products / my listings |
| Events | Publishes product.published, product.price_updated, product.sold_out; consumes ocr.drafts_ready |

## Endpoints to build
- `GET /products`
- `GET /products/search`
- `GET /products/:id`
- `POST /products`
- `PATCH /products/:id`
- `PATCH /products/:id/price`
- `DELETE /products/:id`
- `GET /prices/board`

Every service also exposes `GET /health` and `GET /metrics` (already done).

## Data owned
Products, categories, units, price history, photo keys (MinIO). No other service reads this database directly: other services call the API or listen to events.

## Run locally
```bash
npm install
cp .env.example .env
npm run dev          # watch mode on port 3002
npm test             # unit + e2e tests
npm run lint
```

## Definition of done for a feature
- Endpoint + validation + unit/e2e test (coverage stays >= 60%)
- OpenAPI notes updated in `docs/api/product-service.md`
- Events documented in `docs/events.md` if added or changed
- CI green on the pull request, reviewed by one teammate

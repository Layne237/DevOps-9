# Progress — KEGNE MELVINE

Updated by the AI agent (Claude Code or opencode) or by KEGNE MELVINE at the end of every session.
The next session starts by reading this file.

## Current task
- KEGNE's work is implemented and split into three branches ready for PRs into `develop`:
  `feature/kegne/app-shell-design-system`, `feature/kegne/FR-B04-place-order`,
  `feature/kegne/FR-S05-seller-dashboard`.

## Next steps
1. Open the three PRs into `develop`, ask a teammate for review, merge with a merge commit.
2. Generate the missing Seller dashboard Stitch screen (Annex A prompt 8) into
   `docs/design/stitch/seller_dashboard/`; `frontend/src/features/seller/pages.tsx` already works with
   `GET /orders/stats/seller` and can then be re-skinned to the exported `code.html`.
3. Replace the dev fallbacks: gateway `auth_request` (song, branch #3) must inject `X-User-Id` /
   `X-User-Role`; product-service (atanga) must expose `GET /products/:id` so place-order stops using
   the client snapshot. Both are documented as stubs in `docs/api/order-service.md`.
4. Add Playwright (place order → see it in My orders; rate a delivered order) once the gateway route
   and Hermine's feedback endpoint are merged.
5. Run the same smoke test through the gateway once song's `auth_request` + order route are merged.

## What was built (files)
- **Shell/design system:** `frontend/src/i18n/{LanguageContext.tsx,translations.ts}`,
  `frontend/src/components/{Button,Card,PriceTag,StatusChip,BottomNav,LanguageToggle,AppLayout}.tsx`,
  extended tokens in `frontend/src/index.css`, Material Symbols in `index.html`, manifest copy fixed.
- **order-service:** Prisma schema + `prisma/migrations/20261204000000_init_orders`,
  `src/prisma/`, `src/orders/{orders.module,orders.controller,orders.service,order.types}.ts`,
  DTOs, `src/events/order-event.publisher.ts` (`RabbitMqOrderEventPublisher` on `agrolink.events`
  with logging fallback), `src/app.setup.ts`, `src/common/` (filter + actor decorator),
  `test/support/fake-prisma.ts`, unit + e2e tests, `start:prod` / Dockerfile CMD.
- **Order screens:** `frontend/src/features/orders/{api.ts,types.ts,RatingSheet.tsx,pages.tsx}`
  (Place order, Confirmation, My orders Active/History); seller dashboard in
  `frontend/src/features/seller/pages.tsx`.
- **Rating wiring:** `RatingSheet` posts `{orderId, stars, comment}` to the agreed
  `POST /api/feedback/ratings` endpoint owned by HERMINE.
- **Docs:** `docs/api/order-service.md` filled.

## Checks run (2026-12-04)
- `services/order-service`: `lint`, `format:check`, `test:cov` (22 tests, 95.27 % lines), `build` — all pass.
- `frontend`: `lint`, `format:check`, `test:cov` (19 tests, 71.54 % lines), `build` — all pass.
- `docker compose -f infra/docker-compose.yml config -q` — pass.
- Docker smoke test: `compose up --build postgres rabbitmq order-service` — image built,
  `prisma migrate deploy` applied, `/health` ok. `POST /orders` → 201 (`totalFcfa` 6000, PENDING,
  history row); `PATCH …/status CONFIRMED` → 200. RabbitMQ received `order.created` and
  `order.status_changed` on `agrolink.events` with the docs/events.md envelope (persistent messages).

## Blockers
- `services/feedback-service` and `frontend/src/features/feedback` were reassigned to HERMINE on
  `develop`; KEGNE's local feedback-service implementation was therefore not pushed.
- Seller dashboard design still missing (Annex A of the cahier is not in this repo; only a link).
- Gateway JWT (`auth_request`) and product-service endpoints are still stubs upstream.

## Log (newest first)
| Date | Agent | Branch | Done |
|---|---|---|---|
| 2026-12-04 | opencode | feature/kegne/* | Shell + i18n + shared components; order-service Prisma/API/events/tests; RabbitMQ publisher + fallback; order screens + RatingSheet; seller dashboard; docs + progress |
| 2026-11-29 | Claude (scaffold) | main | Project scaffold created: services, CI/CD, compose, docs |

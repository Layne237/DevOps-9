# AgroLink — DevOps 9

A marketplace that connects Cameroonian farmers directly to buyers, through a web app (PWA) and
USSD/SMS for basic phones. Built as microservices with a full CI/CD pipeline for the DevOps course at IUC Douala.

[![ci-gateway](https://github.com/Layne237/DevOps-9/actions/workflows/ci-gateway.yml/badge.svg?branch=develop)](https://github.com/Layne237/DevOps-9/actions/workflows/ci-gateway.yml)
[![ci-auth](https://github.com/Layne237/DevOps-9/actions/workflows/ci-auth.yml/badge.svg?branch=develop)](https://github.com/Layne237/DevOps-9/actions/workflows/ci-auth.yml)
[![ci-admin](https://github.com/Layne237/DevOps-9/actions/workflows/ci-admin.yml/badge.svg?branch=develop)](https://github.com/Layne237/DevOps-9/actions/workflows/ci-admin.yml)
[![ci-product](https://github.com/Layne237/DevOps-9/actions/workflows/ci-product.yml/badge.svg?branch=develop)](https://github.com/Layne237/DevOps-9/actions/workflows/ci-product.yml)
[![ci-ocr](https://github.com/Layne237/DevOps-9/actions/workflows/ci-ocr.yml/badge.svg?branch=develop)](https://github.com/Layne237/DevOps-9/actions/workflows/ci-ocr.yml)
[![ci-ussd](https://github.com/Layne237/DevOps-9/actions/workflows/ci-ussd.yml/badge.svg?branch=develop)](https://github.com/Layne237/DevOps-9/actions/workflows/ci-ussd.yml)
[![ci-order](https://github.com/Layne237/DevOps-9/actions/workflows/ci-order.yml/badge.svg?branch=develop)](https://github.com/Layne237/DevOps-9/actions/workflows/ci-order.yml)
[![ci-notification](https://github.com/Layne237/DevOps-9/actions/workflows/ci-notification.yml/badge.svg?branch=develop)](https://github.com/Layne237/DevOps-9/actions/workflows/ci-notification.yml)
[![ci-feedback](https://github.com/Layne237/DevOps-9/actions/workflows/ci-feedback.yml/badge.svg?branch=develop)](https://github.com/Layne237/DevOps-9/actions/workflows/ci-feedback.yml)
[![ci-frontend](https://github.com/Layne237/DevOps-9/actions/workflows/ci-frontend.yml/badge.svg?branch=develop)](https://github.com/Layne237/DevOps-9/actions/workflows/ci-frontend.yml)
[![deploy](https://github.com/Layne237/DevOps-9/actions/workflows/deploy.yml/badge.svg?branch=develop)](https://github.com/Layne237/DevOps-9/actions/workflows/deploy.yml)

## Team and ownership
Each member owns complete services end to end: screens, API, database, Dockerfile, CI workflow.

| Member | GitHub | Services | Screens | CI workflows |
|---|---|---|---|---|
| **SONG MARTIN ARIEL EUDES** (leader) | [@Layne237](https://github.com/Layne237) | api-gateway, auth-service, admin-service · infra, deploy, monitoring | Onboarding, Login, Sign up, OTP, Admin dashboard, Admin users, Moderation | ci-gateway, ci-auth, ci-admin, deploy, contributions |
| **ATANGA KING DAVID** | [@Daviddking42](https://github.com/Daviddking42) | product-service, ocr-service, ussd-service | Marketplace, Search, Product detail, Add product, My listings, Scan notebook, Review OCR drafts, USSD demo | ci-product, ci-ocr, ci-ussd |
| **KEGNE MELVINE** | [@kengnemelvine86-prog](https://github.com/kengnemelvine86-prog) | order-service · frontend shell (components, design tokens, PWA) | Place order, Order confirmation, My orders (Active + History tabs), Seller dashboard | ci-order, ci-frontend |
| **HERMINE** | [@herminejoy123](https://github.com/herminejoy123) | notification-service, feedback-service | Notifications, Help & support, Rating sheet | ci-notification, ci-feedback |

Full mapping: [`docs/design/SCREENS.md`](docs/design/SCREENS.md).

## Project status (Sprint 1)
| Area | Requirement | State |
|---|---|---|
| auth-service | FR-A01 register + OTP verification | ✅ merged ([#12](https://github.com/Layne237/DevOps-9/pull/12)) |
| auth-service | FR-A02 login, refresh-token rotation, JWT, roles guard | ✅ merged ([#19](https://github.com/Layne237/DevOps-9/pull/19)) |
| api-gateway | JWT check at the gateway (`auth_request`), immediate suspension, login rate limit | ✅ merged ([#20](https://github.com/Layne237/DevOps-9/pull/20)) |
| auth-service | FR-A03 user profile (`/users/me`, public profile) | 🔄 in review ([#22](https://github.com/Layne237/DevOps-9/pull/22)) |
| team | HERMINE joins: notification + feedback services | 🔄 in review ([#21](https://github.com/Layne237/DevOps-9/pull/21)) |
| product, order, notification, feedback, ocr, ussd, frontend | first features | ⏳ in progress, see [`docs/progress/`](docs/progress/) |

Each member's live task list is in `docs/progress/<member>.md`; the open work is on the
[issues](https://github.com/Layne237/DevOps-9/issues) and the [Sprint 1 milestone](https://github.com/Layne237/DevOps-9/milestones).

## API in one paragraph
Everything goes through the gateway on port 8080 under `/api/<service>/...`. Routes are **protected by default**:
the gateway asks auth-service to check the `Authorization: Bearer <accessToken>` header and forwards
`X-User-Id`, `X-User-Role` and `X-User-Phone` to the service (services trust these headers and never check JWTs themselves).
Public routes: `/api/auth/*`, USSD/SMS callbacks, and anonymous `GET` on `/api/products` and `/api/prices`.
Errors always look like `{"error":{"code","message"}}`. Details: [`docs/api/README.md`](docs/api/README.md) ·
[`docs/api/auth-service.md`](docs/api/auth-service.md) · [`services/api-gateway/README.md`](services/api-gateway/README.md) ·
events in [`docs/events.md`](docs/events.md).

## Repository map
```
services/
  api-gateway/          NGINX, port 8080 — single entry point          (SONG)
  auth-service/         NestJS, 3001 — accounts, roles, JWT, OTP          (SONG)
  admin-service/        NestJS, 3007 — admin stats, verification, moderation (SONG)
  product-service/      NestJS, 3002 — listings, prices, search           (ATANGA)
  ocr-service/          FastAPI, 8000 — notebook photo → draft listings   (ATANGA)
  ussd-service/         NestJS, 3005 — USSD menus, inbound SMS            (ATANGA)
  order-service/        NestJS, 3003 — orders and status                  (KEGNE)
  notification-service/ NestJS, 3004 — SMS and in-app notifications       (HERMINE)
  feedback-service/     NestJS, 3006 — ratings, reviews, reports          (HERMINE)
frontend/               React + Vite + Tailwind PWA (all screens)
infra/                  docker-compose (stack + Postgres, RabbitMQ, Redis, MinIO, Prometheus, Grafana, Loki)
.github/workflows/      one CI pipeline per service, PR checks, deploy, weekly contribution report
docs/                   cahier des charges, screens, API, events, runbooks, progress per member
scripts/                bootstrap-repo.sh, new-branch.sh, check-all.sh
```

## Quick start
```bash
cp .env.example .env          # set JWT_SECRET (openssl rand -base64 48) outside local dev
docker compose -f infra/docker-compose.yml up -d --build
# Web + API: http://localhost:8080   Grafana: http://localhost:3000 (admin/admin)
# RabbitMQ: http://localhost:15672   Prometheus: http://localhost:9090
```
Work on one service only: `cd services/<name> && npm ci && npm run dev`.

## CI/CD in one picture
```
feature/<member>/<ID>  ──PR──▶  develop  ──release PR──▶  main
        │                          │                         │
   pr-checks + ci-<svc>      ci-<svc> pushes :develop    ci-<svc> pushes :main
   (lint, test, coverage,    deploy → staging-N          deploy → approval → production-N
    build, docker, Trivy)    (automatic)                 (rollback = redeploy an older tag)
```
Details: [`CONTRIBUTING.md`](CONTRIBUTING.md) (git workflow) · [`docs/runbooks/deploy.md`](docs/runbooks/deploy.md) (servers and secrets).

## Working with AI agents (Claude Code / opencode)
Rules: [`AGENTS.md`](AGENTS.md). Both tools read the same rules and the same progress file
(`docs/progress/<member>.md`), and every session ends with a commit and push. If one tool stops,
open the other in the same folder and run `/resume`. Before stopping, run `/handoff`.

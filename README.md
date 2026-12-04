# AgroLink — DevOps 9

A marketplace that connects Cameroonian farmers directly to buyers, through a web app (PWA) and
USSD/SMS for basic phones. Built as microservices with a full CI/CD pipeline for the DevOps course at IUC Douala.

Spec: [`docs/cahier-des-charges.md`](docs/cahier-des-charges.md) · Git workflow: [`CONTRIBUTING.md`](CONTRIBUTING.md) ·
Screens: [`docs/design/SCREENS.md`](docs/design/SCREENS.md) · API: [`docs/api/README.md`](docs/api/README.md)

**SONG** [![ci-gateway](https://github.com/Layne237/DevOps-9/actions/workflows/ci-gateway.yml/badge.svg?branch=develop)](https://github.com/Layne237/DevOps-9/actions/workflows/ci-gateway.yml) [![ci-auth](https://github.com/Layne237/DevOps-9/actions/workflows/ci-auth.yml/badge.svg?branch=develop)](https://github.com/Layne237/DevOps-9/actions/workflows/ci-auth.yml) [![ci-admin](https://github.com/Layne237/DevOps-9/actions/workflows/ci-admin.yml/badge.svg?branch=develop)](https://github.com/Layne237/DevOps-9/actions/workflows/ci-admin.yml) [![deploy](https://github.com/Layne237/DevOps-9/actions/workflows/deploy.yml/badge.svg?branch=develop)](https://github.com/Layne237/DevOps-9/actions/workflows/deploy.yml) [![deploy-frontend](https://github.com/Layne237/DevOps-9/actions/workflows/deploy-frontend.yml/badge.svg)](https://github.com/Layne237/DevOps-9/actions/workflows/deploy-frontend.yml)<br>
**ATANGA** [![ci-product](https://github.com/Layne237/DevOps-9/actions/workflows/ci-product.yml/badge.svg?branch=develop)](https://github.com/Layne237/DevOps-9/actions/workflows/ci-product.yml) [![ci-ocr](https://github.com/Layne237/DevOps-9/actions/workflows/ci-ocr.yml/badge.svg?branch=develop)](https://github.com/Layne237/DevOps-9/actions/workflows/ci-ocr.yml) [![ci-ussd](https://github.com/Layne237/DevOps-9/actions/workflows/ci-ussd.yml/badge.svg?branch=develop)](https://github.com/Layne237/DevOps-9/actions/workflows/ci-ussd.yml)<br>
**KEGNE** [![ci-order](https://github.com/Layne237/DevOps-9/actions/workflows/ci-order.yml/badge.svg?branch=develop)](https://github.com/Layne237/DevOps-9/actions/workflows/ci-order.yml) [![ci-frontend](https://github.com/Layne237/DevOps-9/actions/workflows/ci-frontend.yml/badge.svg?branch=develop)](https://github.com/Layne237/DevOps-9/actions/workflows/ci-frontend.yml) · **HERMINE** [![ci-notification](https://github.com/Layne237/DevOps-9/actions/workflows/ci-notification.yml/badge.svg?branch=develop)](https://github.com/Layne237/DevOps-9/actions/workflows/ci-notification.yml) [![ci-feedback](https://github.com/Layne237/DevOps-9/actions/workflows/ci-feedback.yml/badge.svg?branch=develop)](https://github.com/Layne237/DevOps-9/actions/workflows/ci-feedback.yml)

**Web app (Vercel, frontend only)**: staging (develop) `https://agrolink-devops9-staging.vercel.app` ·
production (main) `https://<project>.vercel.app` · a preview URL per PR, posted as a comment. Live once the Vercel
secrets are set ([`docs/runbooks/vercel.md`](docs/runbooks/vercel.md)); the backend runs on the VM (#10).

## Team and ownership
Each member owns complete services end to end: screens, API, database, Dockerfile, CI workflow.
Reviews are enforced by [`.github/CODEOWNERS`](.github/CODEOWNERS).

| Member | GitHub | Services | Screens | CI workflows |
|---|---|---|---|---|
| **SONG MARTIN ARIEL EUDES** (leader) | [@Layne237](https://github.com/Layne237) | api-gateway, auth-service, admin-service · infra, deploy, monitoring | Onboarding, Login, Sign up, OTP, Admin dashboard, Admin users, Moderation | ci-gateway, ci-auth, ci-admin, deploy, contributions |
| **ATANGA KING DAVID** | [@Daviddking42](https://github.com/Daviddking42) | product-service, ocr-service, ussd-service | Marketplace, Search, Product detail, Add product, My listings, Scan notebook, Review OCR drafts, USSD demo | ci-product, ci-ocr, ci-ussd |
| **KEGNE MELVINE** | [@kengnemelvine86-prog](https://github.com/kengnemelvine86-prog) | order-service · frontend shell (components, header, EN/FR, bottom nav, PWA) | Place order, Order confirmation, My orders, Seller dashboard | ci-order, ci-frontend |
| **HERMINE** | [@herminejoy123](https://github.com/herminejoy123) | notification-service, feedback-service | Notifications, Help & support, Rating sheet | ci-notification, ci-feedback |

## Project status
- ✅ FR-A01 register + OTP verification, auth-service (#12, issue #1)
- ✅ FR-A02 login, JWT, refresh-token rotation, roles guard (#19, issue #2)
- ✅ Gateway JWT protection (`auth_request`), immediate suspension, login/OTP rate limiting, gateway smoke test (#20, issue #3)
- ✅ Trivy image scanning in every pipeline (#13, #15) · Dependabot for actions, npm, pip and Docker (#16)
- 🔄 FR-A03 user profile `/users/me` (#22, issue #4) · HERMINE onboarding and scope split (#21) · ci-auth Trivy fix (#23)
- 🔄 Open: pillow CVEs in ocr-service (#17, atanga) · Postgres in CI (#9) · staging deploy (#10) · auth screens (#5)
- ⏳ product, order, notification and feedback services: first features not started yet, see [`docs/progress/`](docs/progress/)

## Authentication contract
The gateway (`services/api-gateway`) checks the `Authorization: Bearer <accessToken>` JWT with auth-service on every
protected route and forwards the caller to the service in three headers:
- `X-User-Id` (UUID), `X-User-Role` (`SELLER` / `BUYER` / `ADMIN`, uppercase), `X-User-Phone` (`+237…`).
- No `X-User-*` header means a public request (anonymous caller).
- Clients can't spoof these headers: the gateway always overwrites or strips them. Services trust them and never verify JWTs
  themselves; role checks stay in each service.

Public routes and error codes: [`docs/api/README.md`](docs/api/README.md) · gateway details: [`services/api-gateway/README.md`](services/api-gateway/README.md).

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
  src/components/       shared UI: header, EN/FR toggle, bottom nav       (KEGNE)
  src/features/
    auth/ admin/                                                          (SONG)
    catalog/ ocr/ ussd/                                                   (ATANGA)
    orders/ seller/                                                       (KEGNE)
    notifications/ support/                                               (HERMINE)
    feedback/           rating sheet, embedded in My orders               (HERMINE)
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
Work on one Node service only: `cd services/<name> && npm ci && npm run dev`
(OCR: `pip install -r requirements-dev.txt && uvicorn app.main:app --reload`). Run every check: `./scripts/check-all.sh`.

## CI/CD in one picture
```
feature/<member>/<ID>  ──PR──▶  develop  ──release PR──▶  main
        │                          │                         │
   pr-checks + ci-<svc>      ci-<svc> pushes :develop    ci-<svc> pushes :main
   (lint, test, coverage,    deploy → staging-N          deploy → approval → production-N
    build, docker, Trivy)    (automatic)                 (rollback = redeploy an older tag)
```
Details: [`CONTRIBUTING.md`](CONTRIBUTING.md) (git workflow) · [`docs/runbooks/deploy.md`](docs/runbooks/deploy.md) (servers and secrets) ·
[`docs/runbooks/vercel.md`](docs/runbooks/vercel.md) (frontend on Vercel: preview per PR, staging on develop, production on main).

## Working with AI agents (Claude Code / opencode)
Rules: [`AGENTS.md`](AGENTS.md). Both tools read the same rules and the same progress file
(`docs/progress/<member>.md`), and every session ends with a commit and push. If one tool stops,
open the other in the same folder and run `/resume`. Before stopping, run `/handoff`.

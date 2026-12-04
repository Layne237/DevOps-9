# AgroLink — DevOps 9

A marketplace that connects Cameroonian farmers directly to buyers, through a web app (PWA) and
USSD/SMS for basic phones. Built as microservices with a full CI/CD pipeline for the DevOps course at IUC Douala.

![ci-auth](https://github.com/Layne237/DevOps-9/actions/workflows/ci-auth.yml/badge.svg)
![ci-product](https://github.com/Layne237/DevOps-9/actions/workflows/ci-product.yml/badge.svg)
![ci-order](https://github.com/Layne237/DevOps-9/actions/workflows/ci-order.yml/badge.svg)
![ci-frontend](https://github.com/Layne237/DevOps-9/actions/workflows/ci-frontend.yml/badge.svg)
![deploy](https://github.com/Layne237/DevOps-9/actions/workflows/deploy.yml/badge.svg)

## Team and ownership
Each member owns complete services end to end: screens, API, database, Dockerfile, CI workflow.

| Member | Services | Screens | CI workflows |
|---|---|---|---|
| **SONG MARTIN ARIEL EUDES** (leader) | api-gateway, auth-service, admin-service · infra, deploy, monitoring | Onboarding, Login, Sign up, OTP, Admin dashboard, Admin users, Moderation | ci-gateway, ci-auth, ci-admin, deploy, contributions |
| **ATANGA KING DAVID** | product-service, ocr-service, ussd-service | Marketplace, Search, Product detail, Add product, My listings, Scan notebook, Review OCR drafts, USSD demo | ci-product, ci-ocr, ci-ussd |
| **KEGNE MELVINE** | order-service · frontend shell (components, design tokens, PWA) | Place order, Order confirmation, My orders (Active + History tabs), Seller dashboard | ci-order, ci-frontend |
| **HERMINE** | notification-service, feedback-service | Notifications, Help & support, Rating sheet | ci-notification, ci-feedback |

Full mapping: [`docs/design/SCREENS.md`](docs/design/SCREENS.md).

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
cp .env.example .env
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

# AGENTS.md — rules for AI coding agents (Claude Code, opencode, any other)

This file is the single source of truth for agents. Claude Code loads it through `CLAUDE.md`;
opencode loads it automatically. Both tools must behave identically, so that when one stops
(quota, crash, outage) the other continues from exactly the same point.

## Project in one paragraph
AgroLink is a farmer-to-buyer marketplace for Cameroon (web PWA + USSD/SMS), built as microservices
for a DevOps course (group DevOps 9). The grade depends on the CI/CD process and on **each member's
own commits**. Spec: `docs/cahier-des-charges.md`. Screens: `docs/design/SCREENS.md`.

## Who you are working for
Find the member from the current branch: `feature/<member>/...` → `song`, `atanga`, `kegne` or `hermine`.
On `develop`/`main` or if unclear, ask before writing code. Only touch folders that member owns
(see `.github/CODEOWNERS`); cross-service changes need the other owner's review, so stop and say so.

| Member | Services | Frontend folders |
|---|---|---|
| song (leader) | api-gateway, auth-service, admin-service, infra/, .github/ | features/auth, features/admin |
| atanga | product-service, ocr-service, ussd-service | features/catalog, features/ocr, features/ussd |
| kegne | order-service | components/, index.css, public/ (app shell, PWA), features/orders, features/seller |
| hermine | notification-service, feedback-service | features/notifications, features/support, features/feedback (rating sheet, embedded by kegne's My orders) |

## START of every session (mandatory)
1. Run `git status` and `git log --oneline -10` on the current branch.
2. Read `docs/progress/<member>.md` — the **Current task** and **Next steps** sections tell you where the
   previous session (possibly another agent) stopped. Continue from there; do not restart the task.
3. Read the README of the service you are about to change.

## END of every task or session (mandatory — this is what makes the handoff work)
1. Run the checks of every app you changed (commands below). Fix failures before committing.
2. Update `docs/progress/<member>.md`: move done items to **Log**, rewrite **Current task** and
   **Next steps** precisely (file names, function names, what is half-done), list **Blockers**.
3. Commit with a Conventional Commit message and push the branch:
   `git add -A && git commit -m "feat(product): ... (FR-S01)" && git push -u origin HEAD`
4. If you must stop mid-task (limit reached, user leaves), still do steps 2–3 with a commit like
   `wip(product): price history model, migration pending` so nothing is lost.
Never leave uncommitted work at the end of a session.

## Commands
| App | Install | Check (run all before committing) | Run |
|---|---|---|---|
| Node service `services/<name>` | `npm ci` | `npm run lint && npm run format:check && npm run test:cov && npm run build` | `npm run dev` |
| OCR `services/ocr-service` | `pip install -r requirements-dev.txt` | `ruff check . && ruff format --check . && pytest` | `uvicorn app.main:app --reload` |
| Frontend `frontend` | `npm ci` | `npm run lint && npm run format:check && npm test && npm run build` | `npm run dev` |
| Whole stack | — | `docker compose -f infra/docker-compose.yml config -q` | `docker compose -f infra/docker-compose.yml up -d --build` |
| Everything | — | `./scripts/check-all.sh` | — |

## Conventions
- Git: follow `CONTRIBUTING.md` exactly (branch names, Conventional Commits, PR into `develop`).
  Never commit to `main` or `develop`, never force-push, never rewrite pushed history.
- The human member is the author of the commits: do not add AI co-author trailers unless they ask.
- NestJS + TypeScript for Node services; one module per domain under `src/<domain>/`;
  DTOs validated with `class-validator`; each new endpoint gets an e2e test in `test/`.
- Coverage must stay ≥ 60 % (enforced in CI). Keep `/health` and `/metrics` working.
- One database per service; never query another service's database. Cross-service = REST via the
  gateway or events in `docs/events.md` (update that file when you add or change an event).
- Money: integer `priceFcfa`. Phones: `+237…`. UI text in English and French.
- UI: rebuild screens from `docs/design/stitch/<screen>/code.html` + `screen.png` using the Tailwind
  tokens in `frontend/src/index.css`. Escrow and in-app payment blocks are out of scope (see SCREENS.md).
- Secrets only in `.env` (git-ignored) or GitHub Secrets. Never print or commit keys.

## Don't
- Don't change `.github/workflows/`, `infra/` or another member's folders unless the branch owner is
  `song` or the user explicitly asks.
- Don't add new dependencies without saying why in the commit message.
- Don't delete tests to make CI pass.

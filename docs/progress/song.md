# Progress — SONG MARTIN ARIEL EUDES (leader)

Updated by the AI agent (Claude Code or opencode) or by SONG MARTIN ARIEL EUDES (leader) at the end of every session.
The next session starts by reading this file.

## Current task
- Branch `ci/song/vercel-frontend`: frontend deploy to Vercel from GitHub Actions; PR into `develop` open, waiting for review.
- FR-A03 (#4) is done: PR #22 merged (`GET/PATCH /users/me`, `GET /users/:id`, 95 tests, 99.4 % lines).

## Next steps
1. Get the `ci/song/vercel-frontend` PR reviewed and merged, then add the 3 Vercel secrets (see Hosting decision below).
2. Apply the CVE-2026-137199 Dockerfile fix (remove npm/npx/corepack from the runtime stage, start with `node`) to
   `services/admin-service` on a `fix/song/...` branch; tell atanga, kegne and hermine to do the same in their services.
3. Then `ci/song/postgres-in-ci` (#9): postgres:16 service container in `_node-service.yml`, `prisma migrate deploy` before tests
   (only for services that have a `prisma/` folder).
4. Then `ci/song/deploy-staging` (#10, needs the `JWT_SECRET` secret in the `staging` environment).
5. Frontend auth screens `feature/song/FR-A01-auth-screens` (#5) once the API is merged.

### FR-A03 notes
- `UsersModule` (src/users/) imports `AuthModule` for `JwtAuthGuard`; every route is guarded.
- A `user.updated` event is not published (not in docs/events.md); there's a TODO in `UsersService.updateOwnProfile`.
- Phone change is not supported (it would need a new OTP flow).

### Hosting decision (2026-12-04)
- **Vercel = frontend only** (static Vite build, `deploy-frontend.yml`, runbook `docs/runbooks/vercel.md`).
- **Backend** (gateway, services, Postgres, RabbitMQ) runs on the VM from `ci/song/deploy-staging` (#10).
- When #10 gives the VM a public HTTPS host: add the `/api/:path*` rewrite to `frontend/vercel.json`, before the SPA rewrite
  (template in the runbook, section 4). Until then API calls from the Vercel site have no backend.
- To activate: create the Vercel project (`vercel link` in `frontend/`), add the `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`
  repository secrets; the workflow only runs from `develop` (workflow_run), so the first deploy happens after the PR is merged.

### Gateway notes (#3)
- Unknown `/api/*` paths return a JSON 404 without a token check (`return` runs before `auth_request`; nothing is behind it).
- Public GET on products/prices: a token is optional, but if one is sent it must be valid (an expired token gives 401, and the frontend should refresh).
- The `api` limit (20 r/s) moved from `location /api/` (where it never applied, because more specific locations win) to the server level.

### FR-A02 notes
- JWT `role` is uppercase (`SELLER|BUYER|ADMIN`); `docs/api/README.md` updated to match (it said lowercase).
- `checkProductionSecrets()` (src/config.ts): with NODE_ENV=production, startup fails without `JWT_SECRET` and logs a warning for
  a placeholder or a secret under 32 characters. Compose now passes `JWT_SECRET` (placeholder default → warning only).
- Staging/production need a real `JWT_SECRET` GitHub secret (`openssl rand -base64 48`) → part of `ci/song/deploy-staging` (#10).
- Suspension is immediate since #3: the guard and `/auth/verify` check the user's status on every request.
- Login, register and OTP are rate-limited at the gateway since #3.

### FR-A01 notes for the next session
- `SmsSender` (src/auth/sms/sms-sender.ts) → `ConsoleSmsSender` stub; replace it with a notification-service client later.
- `EventPublisher` (src/auth/events/event-publisher.ts) → `LoggingEventPublisher` stub, TODO RabbitMQ on `agrolink.events`.
- Added `language` (EN|FR, default FR) to `User`, not in the original spec: `user.registered` already promised it.
- e2e tests use the in-memory `test/support/fake-prisma.ts`, so CI needs no database. Extend it when new queries are added.
- The container now runs `prisma migrate deploy` on start (`npm run start:prod`); `prisma` is a runtime dependency.
  Since #23 the image has no npm: `CMD` runs `node_modules/.bin/prisma migrate deploy && exec node dist/main.js` directly.
- No Node on this machine: the checks were run with `docker run node:22-alpine` mounting the service folder.

### Branch plan
Rule: when starting a branch that has no commits yet, first run `git merge develop` on it so it never starts stale.

| Branch | Scope | Issue | Status |
|---|---|---|---|
| `feature/song/FR-A01-register` | register + OTP verification (auth-service) | #1 | done (PR #12 merged) |
| `feature/song/FR-A02-login-jwt` | login, refresh token, JWT, roles guard (auth-service) | #2 | done (PR #19 merged) |
| `feature/song/FR-A02-gateway-jwt` | JWT check at the NGINX gateway (auth_request) | #3 | done (PR #20 merged) |
| `feature/song/FR-A03-profile` | GET/PATCH /users/me (auth-service) | #4 | done (PR #22 merged) |
| `feature/song/FR-A01-auth-screens` | Onboarding, Login, Sign up, OTP screens (frontend/src/features/auth) | #5 | not started |
| `feature/song/FR-AD01-admin-users` | list, verify, suspend users (admin-service + screen) | #6 | not started |
| `feature/song/FR-AD02-admin-dashboard` | stats + dashboard screen | #7 | not started |
| `feature/song/FR-AD03-moderation` | moderation queue + screen | #8 | not started |
| `ci/song/postgres-in-ci` | PostgreSQL service container in the reusable CI workflow | #9 | not started |
| `ci/song/deploy-staging` | EC2 staging server + deploy secrets | #10 | not started |
| `ci/song/monitoring-alerts` | Grafana dashboards + alert rules | #11 | not started |
| `chore/song/add-hermine-member` | HERMINE added as 4th member, kegne's part split, README update | — | done (PR #21 merged) |
| `ci/song/vercel-frontend` | Vercel frontend: preview per PR, staging on develop, production on main | — | PR open |
| `fix/song/ci-auth-npm-cve` | ci-auth Trivy fix: npm removed from the auth runtime image (CVE-2026-137199) | — | done (PR #23 merged) |

Labels `song` + `feature`/`ci`, assignee Layne237. Milestone "Sprint 1": #1, #2, #3, #5, #9.

## Blockers
- CVE-2026-137199 (cross-spawn in the node:22-alpine npm) fails the Trivy step of every Node service: auth fixed (PR #23 and #22 merged); admin (song) still to do; product/ussd (atanga), order (kegne), notification/feedback (hermine) must apply the same Dockerfile change.
- `ci-ocr` Docker job is red until #17 (pillow, atanga) is fixed; #17 is still open.

## Log (newest first)
| Date | Agent | Branch | Done |
|---|---|---|---|
| 2026-12-04 | Claude Code | ci/song/vercel-frontend | Vercel frontend: `frontend/vercel.json` (Vite, SPA rewrite, Git auto-deploy off), `deploy-frontend.yml` (workflow_run after a green ci-frontend: preview + PR comment, develop → staging alias, main → production with approval, skips with a notice without VERCEL_* secrets), `VITE_API_BASE_URL` + `apiUrl()` in `frontend/src/app/config.ts`, runbook `docs/runbooks/vercel.md`, README URLs + badge. Also a read-only review of kegne's 3 branches (no PRs yet) |
| 2026-12-04 | Claude Code | feature/song/FR-A03-profile | Trivy red on a new CRITICAL (CVE-2026-137199, cross-spawn in the base image's bundled npm): npm/npx/corepack removed from the auth runtime image, CMD runs prisma + node directly. Other Node services (admin, product, order, ussd, notification, feedback) need the same Dockerfile change |
| 2026-12-04 | Claude Code | fix/song/ci-auth-npm-cve, chore/song/add-hermine-member | ci-auth red on develop since #20: Trivy CRITICAL CVE-2026-137199 (cross-spawn in node:22-alpine's bundled npm) → PR #23 removes npm from the runtime image. README: badges per member on develop, team table with GitHub handles (from CODEOWNERS), Project status, Authentication contract, frontend features map, spec/CONTRIBUTING links; all relative links checked. Same CVE will hit admin, product, ussd, order, notification, feedback Dockerfiles |
| 2026-12-04 | Claude Code | chore/song/add-hermine-member | Hermine's GitHub username fixed to `herminejoy123` in CODEOWNERS (was the non-existent `herminejoy13`); she is a collaborator (write) |
| 2026-12-04 | Claude Code | chore/song/add-hermine-member | `/api/feedback/*` added to the route tables and the gateway smoke test; `hermine` label created; Kegne is now a collaborator; PR opened |
| 2026-12-04 | Claude Code | chore/song/add-hermine-member | Hermine added, Kegne's part split (CI regex, contributions, new-branch, CODEOWNERS, templates, RatingSheet placeholder, AGENTS/README/SCREENS/CONTRIBUTING, progress files, events flows, `/api/feedback/` gateway route); PR, `hermine` label and Kegne review request still to do by hand (no gh on this machine) |
| 2026-12-01 | Claude Code | feature/song/FR-A03-profile | FR-A03: users module (GET/PATCH /users/me, GET /users/:id), 17 new tests, API docs; stacked on #20 |
| 2026-12-01 | Claude Code | feature/song/FR-A02-gateway-jwt | #3: gateway auth_request + X-User-* + auth rate limit, immediate suspension in /auth/verify, gateway smoke test in CI, route docs |
| 2026-12-01 | Claude Code | feature/song/FR-A02-login-jwt | FR-A02: refresh_tokens migration, login / refresh (rotation + reuse detection) / logout / verify, JWT + roles guards, 31 new tests, API docs |
| 2026-11-30 | Claude Code | ci/song/* | Trivy pin fixed (#13, merged); nginx base CVE fix + gateway Trivy scan (#15); Dependabot (#16); labels atanga/kegne/dependencies; issue #17 (pillow CVEs) for atanga; develop merged into FR-A01 branch |
| 2026-11-30 | Claude Code | feature/song/FR-A01-register | FR-A01: Prisma User/OtpCode + migration, register / OTP verify / OTP resend, error filter, 43 tests, API docs; 11 branches pushed, issues #1–#11, Sprint 1 milestone, PR opened |
| 2026-11-30 | Claude Code | develop | Bootstrap commit on main + develop (by the leader); 11 song branches created locally; branch plan added |
| 2026-11-29 | Claude (scaffold) | main | Project scaffold created: services, CI/CD, compose, docs |

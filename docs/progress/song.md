# Progress — SONG MARTIN ARIEL EUDES (leader)

Updated by the AI agent (Claude Code or opencode) or by SONG MARTIN ARIEL EUDES (leader) at the end of every session.
The next session starts by reading this file.

## Current task
- Branch `feature/song/FR-A02-gateway-jwt` (#3): done, PR into `develop` open.
  Gateway: protected by default (`auth_request /_auth` → auth-service `/auth/verify`), public opt-outs, `X-User-Id/Role/Phone`
  forwarded and client copies stripped, `auth` rate-limit zone (5 r/min, burst 3) for login/register/otp, JSON 401/403/429/503.
  auth-service: `JwtAuthGuard` checks the user's status by primary key (immediate suspension), `X-Error-Code` header on errors.
  CI: `services/api-gateway/test/smoke.sh` (stub upstreams, 23 checks) runs in ci-gateway before Trivy.

## Next steps
1. Get the #3 PR reviewed and merged (merge commit).
2. Tell atanga and kegne (PR description does): services trust `X-User-Id` / `X-User-Role` from the gateway and must not
   verify JWTs themselves; role checks stay in each service.
3. Next branch: `feature/song/FR-A03-profile` (#4). Run `git merge develop` first. Add a `users` module in auth-service:
   `GET /users/me`, `PATCH /users/me` (fullName, town, language), `GET /users/:id` (public profile). Protect with `JwtAuthGuard`
   (exported by `AuthModule`); `/api/users/*` is already protected at the gateway.
4. Then `ci/song/postgres-in-ci` (#9), then `ci/song/deploy-staging` (#10, needs the `JWT_SECRET` secret in the `staging` environment).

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
- No Node on this machine: the checks were run with `docker run node:22-alpine` mounting the service folder.

### Branch plan
Rule: when starting a branch that has no commits yet, first run `git merge develop` on it so it never starts stale.

| Branch | Scope | Issue | Status |
|---|---|---|---|
| `feature/song/FR-A01-register` | register + OTP verification (auth-service) | #1 | done (PR #12 merged) |
| `feature/song/FR-A02-login-jwt` | login, refresh token, JWT, roles guard (auth-service) | #2 | done (PR #19 merged) |
| `feature/song/FR-A02-gateway-jwt` | JWT check at the NGINX gateway (auth_request) | #3 | PR open |
| `feature/song/FR-A03-profile` | GET/PATCH /users/me (auth-service) | #4 | not started |
| `feature/song/FR-A01-auth-screens` | Onboarding, Login, Sign up, OTP screens (frontend/src/features/auth) | #5 | not started |
| `feature/song/FR-AD01-admin-users` | list, verify, suspend users (admin-service + screen) | #6 | not started |
| `feature/song/FR-AD02-admin-dashboard` | stats + dashboard screen | #7 | not started |
| `feature/song/FR-AD03-moderation` | moderation queue + screen | #8 | not started |
| `ci/song/postgres-in-ci` | PostgreSQL service container in the reusable CI workflow | #9 | not started |
| `ci/song/deploy-staging` | EC2 staging server + deploy secrets | #10 | not started |
| `ci/song/monitoring-alerts` | Grafana dashboards + alert rules | #11 | not started |

Labels `song` + `feature`/`ci`, assignee Layne237. Milestone "Sprint 1": #1, #2, #3, #5, #9.

## Blockers
- CVE-2026-137199 (cross-spawn in the node:22-alpine npm) fails the Trivy step of every Node service: auth fixed in #23/#22; admin (song) still to do; product/ussd (atanga), order (kegne), notification/feedback (hermine) must apply the same Dockerfile change.
- `ci-ocr` Docker job is red until #17 (pillow, atanga) is fixed.

## Log (newest first)
| Date | Agent | Branch | Done |
|---|---|---|---|
| 2026-12-04 | Claude Code | fix/song/ci-auth-npm-cve, chore/song/add-hermine-member | ci-auth red on develop since #20: Trivy CRITICAL CVE-2026-137199 (cross-spawn in node:22-alpine's bundled npm) → PR #23 removes npm from the runtime image. README: badges per member on develop, team table with GitHub handles (from CODEOWNERS), Project status, Authentication contract, frontend features map, spec/CONTRIBUTING links; all relative links checked. Same CVE will hit admin, product, ussd, order, notification, feedback Dockerfiles |
| 2026-12-04 | Claude Code | chore/song/add-hermine-member | Hermine's GitHub username fixed to `herminejoy123` in CODEOWNERS (was the non-existent `herminejoy13`); she is a collaborator (write) |
| 2026-12-04 | Claude Code | chore/song/add-hermine-member | `/api/feedback/*` added to the route tables and the gateway smoke test; `hermine` label created; Kegne is now a collaborator; PR opened |
| 2026-12-04 | Claude Code | chore/song/add-hermine-member | Hermine added, Kegne's part split (CI regex, contributions, new-branch, CODEOWNERS, templates, RatingSheet placeholder, AGENTS/README/SCREENS/CONTRIBUTING, progress files, events flows, `/api/feedback/` gateway route); PR, `hermine` label and Kegne review request still to do by hand (no gh on this machine) |
| 2026-12-01 | Claude Code | feature/song/FR-A02-gateway-jwt | #3: gateway auth_request + X-User-* + auth rate limit, immediate suspension in /auth/verify, gateway smoke test in CI, route docs |
| 2026-12-01 | Claude Code | feature/song/FR-A02-login-jwt | FR-A02: refresh_tokens migration, login / refresh (rotation + reuse detection) / logout / verify, JWT + roles guards, 31 new tests, API docs |
| 2026-11-30 | Claude Code | ci/song/* | Trivy pin fixed (#13, merged); nginx base CVE fix + gateway Trivy scan (#15); Dependabot (#16); labels atanga/kegne/dependencies; issue #17 (pillow CVEs) for atanga; develop merged into FR-A01 branch |
| 2026-11-30 | Claude Code | feature/song/FR-A01-register | FR-A01: Prisma User/OtpCode + migration, register / OTP verify / OTP resend, error filter, 43 tests, API docs; 11 branches pushed, issues #1–#11, Sprint 1 milestone, PR opened |
| 2026-11-30 | Claude Code | develop | Bootstrap commit on main + develop (by the leader); 11 song branches created locally; branch plan added |
| 2026-11-29 | Claude (scaffold) | main | Project scaffold created: services, CI/CD, compose, docs |

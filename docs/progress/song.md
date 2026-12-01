# Progress — SONG MARTIN ARIEL EUDES (leader)

Updated by the AI agent (Claude Code or opencode) or by SONG MARTIN ARIEL EUDES (leader) at the end of every session.
The next session starts by reading this file.

## Current task
- Branch `feature/song/FR-A02-login-jwt` (#2): done, PR into `develop` open. 74 tests, 99 % line coverage, smoke-tested on PostgreSQL 16.
  `POST /auth/login`, `POST /auth/refresh` (rotation + reuse detection), `POST /auth/logout`, `GET /auth/verify`,
  `JwtAuthGuard` + `RolesGuard`/`@Roles()`, migration `20261201000000_refresh_tokens`.

## Next steps
1. Get the FR-A02 PR reviewed and merged (merge commit).
2. Protect `main` and `develop` in GitHub settings; create the `staging` and `production` environments (docs/runbooks/deploy.md).
   Leader's task in the GitHub UI (not done by the agent).
3. Next branch: `feature/song/FR-A02-gateway-jwt` (#3). Run `git merge develop` first. In `services/api-gateway/nginx.conf`, add an internal
   `location = /_auth { proxy_pass http://auth-service:3001/auth/verify; proxy_pass_request_body off; ... }`, put `auth_request /_auth;`
   on protected locations, forward `X-User-Id`/`X-User-Role` with `auth_request_set`, and keep public routes open
   (register, otp, login, refresh, logout, GET products, health).
4. Then `feature/song/FR-A03-profile` (#4): new `users` module in auth-service; protect routes with `JwtAuthGuard` (exported by `AuthModule`).
5. Then `ci/song/postgres-in-ci` (#9).

### FR-A02 notes
- JWT `role` is uppercase (`SELLER|BUYER|ADMIN`); `docs/api/README.md` updated to match (it said lowercase).
- `checkProductionSecrets()` (src/config.ts): with NODE_ENV=production, startup fails without `JWT_SECRET` and logs a warning for
  a placeholder or a secret under 32 characters. Compose now passes `JWT_SECRET` (placeholder default → warning only).
- Staging/production need a real `JWT_SECRET` GitHub secret (`openssl rand -base64 48`) → part of `ci/song/deploy-staging` (#10).
- The access token is stateless: a suspension takes effect within 15 min (the refresh is refused at once).
- No rate limiting on `/auth/login` yet; consider @nestjs/throttler or NGINX `limit_req` in the gateway branch.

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
| `feature/song/FR-A02-login-jwt` | login, refresh token, JWT, roles guard (auth-service) | #2 | PR open |
| `feature/song/FR-A02-gateway-jwt` | JWT check at the NGINX gateway (auth_request) | #3 | not started |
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
- `ci-ocr` Docker job is red until #17 (pillow, atanga) is fixed.
- kegne's GitHub account (`kengnemelvine86-prog`) is not a collaborator yet (or the invite is pending).

## Log (newest first)
| Date | Agent | Branch | Done |
|---|---|---|---|
| 2026-12-01 | Claude Code | feature/song/FR-A02-login-jwt | FR-A02: refresh_tokens migration, login / refresh (rotation + reuse detection) / logout / verify, JWT + roles guards, 31 new tests, API docs |
| 2026-11-30 | Claude Code | ci/song/* | Trivy pin fixed (#13, merged); nginx base CVE fix + gateway Trivy scan (#15); Dependabot (#16); labels atanga/kegne/dependencies; issue #17 (pillow CVEs) for atanga; develop merged into FR-A01 branch |
| 2026-11-30 | Claude Code | feature/song/FR-A01-register | FR-A01: Prisma User/OtpCode + migration, register / OTP verify / OTP resend, error filter, 43 tests, API docs; 11 branches pushed, issues #1–#11, Sprint 1 milestone, PR opened |
| 2026-11-30 | Claude Code | develop | Bootstrap commit on main + develop (by the leader); 11 song branches created locally; branch plan added |
| 2026-11-29 | Claude (scaffold) | main | Project scaffold created: services, CI/CD, compose, docs |

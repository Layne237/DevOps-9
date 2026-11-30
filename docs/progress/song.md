# Progress — SONG MARTIN ARIEL EUDES (leader)

Updated by the AI agent (Claude Code or opencode) or by SONG MARTIN ARIEL EUDES (leader) at the end of every session.
The next session starts by reading this file.

## Current task
- Branch `feature/song/FR-A01-register`: FR-A01 done and pushed, PR into `develop` open (Closes #1). Waiting for CI and a review.

## Next steps
1. Follow the FR-A01 PR: fix CI if it is red, get one teammate's review, merge with "Create a merge commit".
2. Protect `main` and `develop` in GitHub settings; create the `staging` and `production` environments (docs/runbooks/deploy.md).
3. Next branch: `feature/song/FR-A02-login-jwt` (#2). Run `git merge develop` first (after the FR-A01 merge). Reuse `PrismaService`,
   `HttpExceptionFilter`, `configureApp()` and `test/support/test-app.ts`; login must refuse `verified=false` and `status=SUSPENDED` users.
4. Then `ci/song/postgres-in-ci` (#9) so the Prisma migration is tested against a real database in CI.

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
| `feature/song/FR-A01-register` | register + OTP verification (auth-service) | #1 | PR open |
| `feature/song/FR-A02-login-jwt` | login, refresh token, JWT, roles guard (auth-service) | #2 | not started |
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
- none (the local `gh` is 2.4.0: no `gh label`, so labels go through `gh api`)

## Log (newest first)
| Date | Agent | Branch | Done |
|---|---|---|---|
| 2026-11-30 | Claude Code | feature/song/FR-A01-register | FR-A01: Prisma User/OtpCode + migration, register / OTP verify / OTP resend, error filter, 43 tests, API docs; 11 branches pushed, issues #1–#11, Sprint 1 milestone, PR opened |
| 2026-11-30 | Claude Code | develop | Bootstrap commit on main + develop (by the leader); 11 song branches created locally; branch plan added |
| 2026-11-29 | Claude (scaffold) | main | Project scaffold created: services, CI/CD, compose, docs |

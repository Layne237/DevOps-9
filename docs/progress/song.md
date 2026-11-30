# Progress — SONG MARTIN ARIEL EUDES (leader)

Updated by the AI agent (Claude Code or opencode) or by SONG MARTIN ARIEL EUDES (leader) at the end of every session.
The next session starts by reading this file.

## Current task
- Branch `feature/song/FR-A01-register`: implement registration in `services/auth-service` (users module, DTO, PostgreSQL via TypeORM or Prisma, e2e test).

## Next steps
1. Add TypeORM/Prisma + `users` entity (id, phone, name, role, town, passwordHash, verified).
2. `POST /auth/register` + `POST /auth/otp/verify` (OTP stored with 5-min expiry; SMS sent later via notification-service).
3. Protect `main` and `develop` in GitHub settings; create `staging` and `production` environments (docs/runbooks/deploy.md).
4. Build the Login and Sign-up screens in `frontend/src/features/auth`.

### Branch plan
Rule: when starting a branch that has no commits yet, first run `git merge develop` on it so it never starts stale.

| Branch | Scope | Issue | Status |
|---|---|---|---|
| `feature/song/FR-A01-register` | register + OTP verification (auth-service) | — | in progress |
| `feature/song/FR-A02-login-jwt` | login, refresh token, JWT, roles guard (auth-service) | — | not started |
| `feature/song/FR-A02-gateway-jwt` | JWT check at the NGINX gateway (auth_request) | — | not started |
| `feature/song/FR-A03-profile` | GET/PATCH /users/me (auth-service) | — | not started |
| `feature/song/FR-A01-auth-screens` | Onboarding, Login, Sign up, OTP screens (frontend/src/features/auth) | — | not started |
| `feature/song/FR-AD01-admin-users` | list, verify, suspend users (admin-service + screen) | — | not started |
| `feature/song/FR-AD02-admin-dashboard` | stats + dashboard screen | — | not started |
| `feature/song/FR-AD03-moderation` | moderation queue + screen | — | not started |
| `ci/song/postgres-in-ci` | PostgreSQL service container in the reusable CI workflow | — | not started |
| `ci/song/deploy-staging` | EC2 staging server + deploy secrets | — | not started |
| `ci/song/monitoring-alerts` | Grafana dashboards + alert rules | — | not started |

Issue numbers are filled in once `gh` is logged in and the issues are created (labels `song` + `feature`/`ci`, milestone "Sprint 1" for FR-A01, FR-A02, postgres-in-ci).

## Blockers
- none

## Log (newest first)
| Date | Agent | Branch | Done |
|---|---|---|---|
| 2026-11-29 | Claude (scaffold) | main | Project scaffold created: services, CI/CD, compose, docs |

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

## Blockers
- none

## Log (newest first)
| Date | Agent | Branch | Done |
|---|---|---|---|
| 2026-11-29 | Claude (scaffold) | main | Project scaffold created: services, CI/CD, compose, docs |

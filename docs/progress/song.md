# Progress — SONG MARTIN ARIEL EUDES (leader)

Updated by the AI agent (Claude Code or opencode) or by SONG MARTIN ARIEL EUDES (leader) at the end of every session.
The next session starts by reading this file.

## Current task
- Branch `feature/song/FR-A01-register`: **code done, not pushed yet**. 7 local commits are waiting (c11a494..HEAD):
  Prisma schema + migration `20261130000000_init`, `POST /auth/register`, `POST /auth/otp/verify`,
  `POST /auth/otp/resend`, 43 tests (99 % line coverage), docs. Checked against a real PostgreSQL 16 too.
- Stopped because this machine's agent shell has no GitHub credentials (`git push` fails with
  "could not read Username") and `gh` is not logged in.

## Next steps
1. Unblock: `gh auth login` (account Layne237), then `gh auth setup-git`.
2. Push all 11 branches: `for b in $(git branch --format='%(refname:short)' | grep -E '^(feature|ci)/song/'); do git push -u origin "$b"; done`.
3. Create the labels `song`, `feature`, `ci`; one issue per branch (title "<ID>: <description>", assignee Layne237,
   body = requirement + acceptance-criteria checklist + branch name; the cahier is the artifact linked in
   docs/cahier-des-charges.md); milestone "Sprint 1" with FR-A01, FR-A02 and postgres-in-ci. Fill in the Issue column below.
4. Open the PR: `gh pr create --base develop --title "feat(auth): user registration and OTP verification (FR-A01)"`,
   body = PR template with "Closes #<FR-A01 issue>". Check `gh pr checks`.
5. Protect `main` and `develop` in GitHub settings; create the `staging` and `production` environments (docs/runbooks/deploy.md).
6. Next branch: `feature/song/FR-A02-login-jwt` (run `git merge develop` first). Reuse `PrismaService`, `HttpExceptionFilter`,
   `configureApp()` and `test/support/test-app.ts`; login must refuse `verified=false` and `status=SUSPENDED` users.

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
| `feature/song/FR-A01-register` | register + OTP verification (auth-service) | — | in progress (code done, PR pending) |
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
- No GitHub credentials for the agent: branches, issues and PR not on GitHub yet (see Next steps 1–4).
- The cahier artifact could not be read (network error), so the FR-A01 rules come from the leader's instructions.

## Log (newest first)
| Date | Agent | Branch | Done |
|---|---|---|---|
| 2026-11-30 | Claude Code | feature/song/FR-A01-register | FR-A01: Prisma User/OtpCode + migration, register / OTP verify / OTP resend, error filter, 43 tests, API docs (not pushed) |
| 2026-11-30 | Claude Code | develop | Bootstrap commit on main + develop (by the leader); 11 song branches created locally; branch plan added |
| 2026-11-29 | Claude (scaffold) | main | Project scaffold created: services, CI/CD, compose, docs |

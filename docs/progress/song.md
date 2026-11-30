# Progress — SONG MARTIN ARIEL EUDES (leader)

Updated by the AI agent (Claude Code or opencode) or by SONG MARTIN ARIEL EUDES (leader) at the end of every session.
The next session starts by reading this file.

## Current task
- FR-A01 merged into `develop` (PR #12). Issue #1 stays open until the sprint release reaches `main` ("Closes #1" only fires on the default branch).
- Trivy pin fixed (PR #13, merged): `aquasecurity/trivy-action@v0.36.0`. The Docker job now runs and scans for every service.
- Waiting for review/merge: PR #15 `ci/song/fix-nginx-base-cve` (nginx 1.31.10-alpine + `apk upgrade`, Trivy scan in ci-gateway) and
  PR #16 `ci/song/dependabot` (`.github/dependabot.yml` + Dependabot exception in `pr-checks.yml`). Both green.

## Next steps
1. Merge #15 and #16 (merge commit). After #15, `ci-frontend` should be green on `develop`. After #16, Dependabot opens its first PRs on Monday.
2. Follow #17 (atanga, `fix/atanga/pillow-cve`): until it is merged, `ci-ocr` stays red on its Docker job.
3. Protect `main` and `develop` in GitHub settings; create the `staging` and `production` environments (docs/runbooks/deploy.md).
4. Next branch: `feature/song/FR-A02-login-jwt` (#2). Run `git merge develop` first. Reuse `PrismaService`, `HttpExceptionFilter`,
   `configureApp()` and `test/support/test-app.ts`; login must refuse `verified=false` and `status=SUSPENDED` users.
5. Then `ci/song/postgres-in-ci` (#9) so the Prisma migration is tested against a real database in CI.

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
- `ci-ocr` Docker job is red because of pillow CVEs (#17, owner atanga). It isn't a song folder, so it waits for that fix.
- kegne's GitHub account (`kengnemelvine86-prog`) is not a collaborator yet (or the invite is pending), so they can't be assigned to issues.

## Log (newest first)
| Date | Agent | Branch | Done |
|---|---|---|---|
| 2026-11-30 | Claude Code | ci/song/* | Trivy pin fixed (#13, merged); nginx base CVE fix + gateway Trivy scan (#15); Dependabot (#16); labels atanga/kegne/dependencies; issue #17 (pillow CVEs) for atanga; develop merged into FR-A01 branch |
| 2026-11-30 | Claude Code | feature/song/FR-A01-register | FR-A01: Prisma User/OtpCode + migration, register / OTP verify / OTP resend, error filter, 43 tests, API docs; 11 branches pushed, issues #1–#11, Sprint 1 milestone, PR opened |
| 2026-11-30 | Claude Code | develop | Bootstrap commit on main + develop (by the leader); 11 song branches created locally; branch plan added |
| 2026-11-29 | Claude (scaffold) | main | Project scaffold created: services, CI/CD, compose, docs |

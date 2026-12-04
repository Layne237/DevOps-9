# Frontend on Vercel (runbook)

Vercel hosts **only the frontend** (the static React/Vite build in `frontend/`). The backend (gateway + services,
Postgres, RabbitMQ) runs on the VM from task #10 (`ci/song/deploy-staging`, see [`deploy.md`](deploy.md)).
Until that VM exists, pages load on Vercel but API calls have no backend to reach.

Pipeline: [`.github/workflows/deploy-frontend.yml`](../../.github/workflows/deploy-frontend.yml).

| Event | Vercel deployment | URL |
|---|---|---|
| PR touching `frontend/**` | preview | posted as a PR comment (the same comment is updated on every push) |
| push to `develop` | preview, aliased to the stable staging name | `https://agrolink-devops9-staging.vercel.app` (or the `VERCEL_STAGING_ALIAS` variable) |
| push to `main` | production, after manual approval (Environment `production`) | the project's production domain, `https://<project>.vercel.app` |

It runs only after `ci-frontend` succeeds on the same commit (`workflow_run`), so a red pipeline never deploys.
Without the three secrets below, the job prints a `::notice::` and skips. It doesn't fail.

## 1. One-time setup (leader)
1. Create a free (Hobby) account at vercel.com, ideally signing in with GitHub.
2. Link the project from the `frontend/` folder (needs Node 22):
   ```bash
   cd frontend
   npx vercel login
   npx vercel link        # "Link to existing project?" → no → name it e.g. agrolink-devops9
   ```
   In the project settings, leave **Root Directory** empty: the pipeline runs the CLI inside `frontend/`.
   Build settings come from [`frontend/vercel.json`](../../frontend/vercel.json) (Vite, `npm run build`, `dist`).
3. `vercel link` writes `frontend/.vercel/project.json` (git-ignored):
   ```json
   { "orgId": "team_xxx or your user id", "projectId": "prj_xxx" }
   ```
4. Create a token: vercel.com → Account Settings → **Tokens** → create (scope: your account, expiry: end of the course).
5. GitHub → Settings → Secrets and variables → Actions → **New repository secret**:

   | Secret | Value |
   |---|---|
   | `VERCEL_TOKEN` | the token from step 4 |
   | `VERCEL_ORG_ID` | `orgId` from `frontend/.vercel/project.json` |
   | `VERCEL_PROJECT_ID` | `projectId` from `frontend/.vercel/project.json` |

   Optional repository **variable** `VERCEL_STAGING_ALIAS` (e.g. `agrolink-staging-xyz.vercel.app`) if the default
   name is taken.
6. Vercel → Project → Settings → **Deployment Protection**: the free plan protects preview deployments with
   "Vercel Authentication" by default, so reviewers without a Vercel login get a login page. Turn it off for previews
   if PR previews and staging must be public.

## 2. Why Vercel's own Git deploys are disabled
`frontend/vercel.json` sets `"git": { "deploymentEnabled": false }`. Otherwise Vercel would also deploy every push
from its GitHub app, skipping our CI gates (lint, tests, Trivy) and the production approval. Only
`deploy-frontend.yml` deploys, so every deployment shows up in GitHub Actions and in the course's pipeline evidence.

## 3. Free-plan notes
- **Staging URL**: `vercel alias set <deployment> <name>.vercel.app` works on Hobby for any free `*.vercel.app`
  name, so develop gets a stable URL. If the name is taken, the step only warns; set `VERCEL_STAGING_ALIAS`.
  Custom domains are also free on Hobby, but we don't have one.
- **Preview URLs** are unique per deployment (`<project>-<hash>-<scope>.vercel.app`).
- Hobby is for non-commercial use, which is fine for a course project.

## 4. API calls (`VITE_API_BASE_URL`)
The frontend calls the API through `apiUrl()` from [`frontend/src/app/config.ts`](../../frontend/src/app/config.ts).
The base comes from `VITE_API_BASE_URL` at build time, default `/api`:
- local dev: Vite proxies `/api` to the gateway on :8080;
- docker compose: the gateway serves the web app and `/api` on the same host;
- Vercel: keep `/api` and add a rewrite to the backend VM (below), so the browser stays same-origin (no CORS).
  Setting `VITE_API_BASE_URL` to an absolute URL in Vercel → Project → Environment Variables also works, but then
  the gateway must allow CORS for the Vercel domain.

### TODO (task #10): `/api` rewrite to the backend VM
Once the VM has a public HTTPS hostname, add this rewrite to `frontend/vercel.json` **before** the SPA rewrite
(rewrites are checked in order):
```json
{ "source": "/api/:path*", "destination": "https://<backend-host>/api/:path*" }
```
It isn't there yet because the host doesn't exist. Until then, the SPA rewrite also answers `/api/*` with
`index.html`.

## 5. Rollback
Vercel → Project → Deployments → pick an older production deployment → **Promote to Production** (instant).
Or `npx vercel rollback <deployment-url> --token=...`. Redeploying an older commit through the pipeline also works.

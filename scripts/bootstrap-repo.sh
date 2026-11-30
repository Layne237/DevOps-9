#!/usr/bin/env bash
# One-time setup, run by the LEADER (SONG) from the project folder:
#   ./scripts/bootstrap-repo.sh <atanga-github-username> <kegne-github-username> [--protect]
# - fills CODEOWNERS with real usernames
# - makes the first commit and pushes main
# - creates develop and the week-1 feature branch of each member
# - with --protect and the GitHub CLI (gh) logged in: protects main and develop
set -euo pipefail

REMOTE_URL="https://github.com/Layne237/DevOps-9.git"
ATANGA_GH="${1:-}"; KEGNE_GH="${2:-}"; PROTECT="${3:-}"

if [ -z "$ATANGA_GH" ] || [ -z "$KEGNE_GH" ]; then
  echo "Usage: $0 <atanga-github-username> <kegne-github-username> [--protect]"; exit 1
fi
if [ -z "$(git config --global user.email || true)$(git config user.email || true)" ]; then
  echo "Set your identity first (use the email of your GitHub account):"
  echo '  git config --global user.name "SONG MARTIN ARIEL EUDES"'
  echo '  git config --global user.email "<your-github-email>"'
  exit 1
fi

sed -i.bak "s/@ATANGA_GITHUB/@${ATANGA_GH}/g; s/@KEGNE_GITHUB/@${KEGNE_GH}/g" .github/CODEOWNERS && rm -f .github/CODEOWNERS.bak

[ -d .git ] || git init -b main
git remote get-url origin >/dev/null 2>&1 || git remote add origin "$REMOTE_URL"
chmod +x scripts/*.sh

git add -A
git commit -m "chore: initial project scaffold (8 microservices, gateway, frontend, CI/CD, infra, docs)"
git push -u origin main

git switch -c develop
git push -u origin develop

for b in feature/song/FR-A01-register feature/atanga/FR-S01-create-product feature/kegne/app-shell-design-system; do
  git branch "$b" develop
  git push -u origin "$b"
done
git switch develop

if [ "$PROTECT" = "--protect" ] && command -v gh >/dev/null; then
  REPO="Layne237/DevOps-9"
  for br in main develop; do
    gh api -X PUT "repos/$REPO/branches/$br/protection" --input - <<JSON
{
  "required_status_checks": { "strict": false, "contexts": [] },
  "enforce_admins": false,
  "required_pull_request_reviews": { "required_approving_review_count": 1, "require_code_owner_reviews": true },
  "restrictions": null,
  "allow_force_pushes": false,
  "allow_deletions": false
}
JSON
    echo "Protected $br"
  done
fi

cat <<'MSG'

Done. Next:
  1. GitHub → Settings → Environments: create "staging" and "production" (add yourself as required reviewer on production).
  2. Add ATANGA and KEGNE as collaborators (Settings → Collaborators), with Write access.
  3. Each member: clone, set git user.name/user.email (GitHub email!), then
       git switch feature/<member>/...   and start with docs/progress/<member>.md
MSG

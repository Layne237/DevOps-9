#!/usr/bin/env bash
# Usage: ./scripts/new-branch.sh <song|atanga|kegne|hermine> <ID> <short-name> [type]
# Example: ./scripts/new-branch.sh atanga FR-S02 edit-product        -> feature/atanga/FR-S02-edit-product
#          ./scripts/new-branch.sh song deploy-staging "" ci           -> ci/song/deploy-staging
set -euo pipefail
MEMBER="${1:?member: song|atanga|kegne|hermine}"; ID="${2:?ID or name}"; NAME="${3:-}"; TYPE="${4:-feature}"
case "$MEMBER" in song|atanga|kegne|hermine) ;; *) echo "member must be song, atanga, kegne or hermine"; exit 1;; esac
if [ -n "$(git status --porcelain)" ]; then echo "Commit or stash your changes first."; exit 1; fi
BRANCH="$TYPE/$MEMBER/$ID${NAME:+-$NAME}"
git switch develop
git pull --ff-only
git switch -c "$BRANCH"
echo "On $BRANCH — remember: git push -u origin HEAD, then open a PR into develop."

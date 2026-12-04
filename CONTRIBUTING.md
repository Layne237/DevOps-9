# Git workflow — DevOps 9

The lecturer grades the DevOps/CI-CD process **and each member's own pushes**. So every member
commits and pushes their own work, from their own machine, under their own GitHub account.

## 0. One-time setup (each member)
```bash
git clone https://github.com/Layne237/DevOps-9.git && cd DevOps-9
git config user.name  "ATANGA KING DAVID"          # your real name
git config user.email "you@example.com"            # MUST be an email verified on your GitHub account,
                                                   # otherwise your commits are not counted for you
```

## 1. Branches
| Branch | Purpose | Who pushes |
|---|---|---|
| `main` | Production. Protected. Only release PRs from `develop` (or `hotfix/*`) | nobody directly |
| `develop` | Staging / integration. Protected. Receives feature PRs | nobody directly |
| `feature/<member>/<ID>-<short-name>` | One requirement or task | its owner |
| `fix/<member>/<short-name>` | Bug fix | its owner |
| `ci/<member>/...`, `docs/<member>/...`, `test/<member>/...`, `chore/<member>/...` | Pipeline, docs, tests, tooling | its owner |
| `hotfix/<short-name>` | Urgent production fix, from `main` | leader |

`<member>` is `song`, `atanga`, `kegne` or `hermine`. The `pr-checks` workflow rejects other names.
Examples: `feature/atanga/FR-S01-create-product`, `feature/kegne/FR-B04-place-order`, `ci/song/deploy-staging`.

## 2. Daily loop
```bash
./scripts/new-branch.sh atanga FR-S01 create-product   # = switch to develop, pull, create the branch
# ... code + tests ...
git add -A
git commit -m "feat(product): create product endpoint (FR-S01)"
git push -u origin HEAD
# open a Pull Request into develop on GitHub, assign one teammate as reviewer
```
Push at least once per working session: small, frequent commits show steady individual work.

## 3. Commit messages (Conventional Commits)
`<type>(<scope>): <summary>` — types: `feat`, `fix`, `test`, `docs`, `ci`, `chore`, `refactor`, `perf`.
Scope = service or area: `auth`, `product`, `order`, `ocr`, `ussd`, `notification`, `feedback`, `admin`,
`gateway`, `frontend`, `infra`, `ci`. Put the requirement ID at the end when there is one.

## 4. Pull requests
- Target `develop`. Title in Conventional Commits form (checked by CI).
- CI of the touched service must be green; one approving review (Code Owners apply).
- Merge with **Create a merge commit**, not squash, so each member's individual commits stay
  visible in the history (important for the evaluation).
- Delete the branch after merge.

## 5. Releases
Leader opens a PR `develop → main` titled `chore(release): vX.Y.Z` at the end of each sprint.
Merging it triggers the production deploy after approval. Tag the release: `git tag vX.Y.Z && git push --tags`.

## 6. Who owns what
See `README.md` (team table), `.github/CODEOWNERS` and `docs/design/SCREENS.md`.

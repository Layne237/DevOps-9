# Deployment runbook (staging and production)

The pipeline works before any server exists: CI builds, scans and pushes images, and `deploy`
promotes them to a release tag. The SSH step runs only once the secrets below are set.

## 1. One-time GitHub settings (leader)
1. **Settings → Branches → Add rule** for `main` and for `develop`:
   require a pull request, 1 approval, review from Code Owners, status checks to pass
   (`pr-checks` + the `ci-*` of the changed service), no direct pushes, no force pushes.
2. **Settings → Environments**: create `staging` and `production`.
   On `production`, add **Required reviewers** (the leader) → this is the manual approval gate.
3. **Settings → Actions → General → Workflow permissions**: Read and write.
4. **Packages**: after the first push, open each package on GHCR and link it to the repository.

## 2. Servers (AWS EC2, Ubuntu 24.04, t3.small or larger)
```bash
sudo apt update && sudo apt install -y docker.io docker-compose-v2
sudo usermod -aG docker ubuntu && newgrp docker
mkdir -p ~/agrolink && cp .env.example ~/agrolink/.env   # then edit secrets
```
Security group: open 22 (your IP only) and 80/8080. Keep 5432, 5672 and 9090 closed.

## 3. Environment secrets (Settings → Environments → staging / production)
| Secret | Value |
|---|---|
| `DEPLOY_HOST` | Public IP or DNS of the VM |
| `DEPLOY_USER` | `ubuntu` |
| `DEPLOY_SSH_KEY` | Private key whose public key is in `~/.ssh/authorized_keys` on the VM |

## 4. Flow
- Merge a PR into `develop` → `ci-<service>` pushes `:<sha>` and `:develop` → `deploy` tags everything `staging-N` and restarts staging.
- Merge `develop` into `main` (release PR) → images `:main` → `deploy` waits for approval → `production-N`.
- **Rollback**: Actions → deploy → Run workflow → environment + `rollback_tag` = an earlier `production-N`.

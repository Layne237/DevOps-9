---
description: Start a new feature branch for a requirement, e.g. /feature atanga FR-S02 edit-product
---
Arguments: $ARGUMENTS  (member, requirement ID, short-name)

1. Make sure the working tree is clean (if not, run the handoff steps first).
2. `git switch develop && git pull` then `git switch -c feature/<member>/<ID>-<short-name>`.
3. Read the requirement in `docs/cahier-des-charges.md`, the service README and the Stitch screen in `docs/design/SCREENS.md`.
4. Write "Current task" and "Next steps" for it in `docs/progress/<member>.md`, commit `docs(<scope>): plan <ID>` and push.
5. Implement it step by step following AGENTS.md, committing after each working step.

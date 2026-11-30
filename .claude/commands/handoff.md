---
description: Save progress so another agent can continue (run before stopping)
---
Prepare a clean handoff, following the END-of-session rules in AGENTS.md:

1. Run the checks for every app changed on this branch; report failures instead of hiding them.
2. Update `docs/progress/<member>.md`: add a Log row (date, your agent name, branch, what was done), rewrite "Current task" and "Next steps" precisely (files, functions, what is half-done), update "Blockers".
3. `git add -A`, commit with a Conventional Commit message (use `wip(scope): ...` if the task is unfinished), and `git push -u origin HEAD`.
4. Print the branch name and the last commit hash.
$ARGUMENTS

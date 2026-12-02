# Trip Hub

Code lives in `trip-hub/`. Start each session with `trip-hub/docs/HANDOFF.md`, then `trip-hub/tasks/todo.md`.
Commands: see HANDOFF "Commands" (backend venv in `trip-hub/backend/.venv`).

## Skill routing

Several installed plugins overlap. Use exactly these:

| Job | Skill |
|---|---|
| Whole-repo audit | `ponytail:ponytail-audit` |
| New feature or behaviour change | `agent-skills:spec-driven-development` → `agent-skills:planning-and-task-breakdown` → `agent-skills:incremental-implementation` |
| Bug fix or any code change | `mattpocock-skills:tdd` (regression test first) |
| Something broke, cause unknown | `agent-skills:debugging-and-error-recovery`, then `mattpocock-skills:tdd` for the fix |
| Choosing between design options | `agent-skills:doubt-driven-development` |
| Dependency or library change | `agent-skills:source-driven-development` |
| Review before commit or push | `agent-skills:code-review-and-quality` |
| Commits, push, PRs | `agent-skills:git-workflow-and-versioning` |
| Journal, handoff, README, ADRs | `agent-skills:documentation-and-adrs` |

## Rules

- Regression test first for every fix; backend pytest/ruff/format/mypy, recorded eval gate (`python -m evals.run --recorded --check`) and frontend test/lint/build stay green.
- Journal every meaningful task in `trip-hub/docs/JOURNAL.md` with **Skills used** (invoked vs reused; never infer past usage), and add a row to its summary table.
- Ask before: schema migrations, dependency changes, CI changes, gold-label edits, deleting or reattaching legacy orphan rows.
- One local commit per ticket with `Fixes #N`. Never push without explicit approval in the current conversation.
- Issues live on the fork `lycheebeng/Trip_hub` (numbers restart at #1; older `#1-#9` refer to upstream `BengChee/AI-learning`).
- Never commit `.env`, databases or backups, caches, or browser outputs. Use synthetic data only.

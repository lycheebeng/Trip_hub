# Trip Hub: Session Handoff

Updated: 2026-12-04 (Claude Code). Read the repository [CLAUDE.md](../../CLAUDE.md) (skill routing and rules), then [todo](../tasks/todo.md), [plan](../tasks/plan.md), [spec](../SPEC.md), [README](../README.md) and the [journal](JOURNAL.md) (index; entries in `journal/YYYY-MM.md`).

## Goal
Local travel-planning showcase: merge itineraries, review/map places, compare routes, manage bookings/expenses and inspect model usage. FastAPI + React/TypeScript; Compose PostgreSQL or native SQLite.

## Current state
- Development moved from GitHub Copilot to Claude Code on 2026-12-02. Working repository: fork `lycheebeng/Trip_hub` (`origin`), parent upstream `BengChee/AI-learning`. Do not create/push `main`.
- Check `git status -sb` for whether `master` is ahead of `origin/master`; every push needs explicit user approval.
- Upstream spec-gap work (#1-#9 on `BengChee/AI-learning`) is complete; both original-spec gaps are closed.
- Fork audit (issues on `lycheebeng/Trip_hub`, numbering restarts at #1): parent #1 open. Closed: #2 geocoder failure no longer aborts an import (plus follow-up: a not-found saved place fills in on re-import), #3 booking cost without currency listed as unconverted, #4 shared `get_owned_trip`, #5 PDF parsing off the event loop. Closed later: #7 test client on `httpx2` (approved dependency); #6 revised option A (see Decisions). #8 one saved place joined at most once per import (best claim wins). No fork tickets open except parent #1.
- Fork CI: first run, started manually, green at `13d0315` (backend, frontend incl. browser e2e, Compose/PostgreSQL, Gitleaks): [run 46903292576](https://github.com/lycheebeng/Trip_hub/actions/runs/46903292576). After the owner confirmed workflows in the Actions tab (2026-12-03), the push of `6185d47` started CI on its own and all four jobs passed: [run 46935375781](https://github.com/lycheebeng/Trip_hub/actions/runs/46935375781).
- Trip enhancements ([spec delta](../SPEC-trip-enhancements.md), implemented 2026-12-03, fork #9-#13, local commits, not pushed): remove a source box; Country field with datalist and currency auto-fill; map frames the trip's country (`GET /trips/{id}/country-bounds`, null when unknown); transport costs in the trip's currency; Grab fare range for Singapore/Malaysia/Thailand.
- Fork #14 (2026-12-04): Ollama's 4k default context silently dropped the start of long itineraries; fixed by `OLLAMA_CONTEXT_LENGTH=16384` (Compose service, README, and the Windows user variable on this machine) plus an `LLMError` when a server reports more than 8 characters per prompt token.
- Previous environment (Copilot machine, not present in this clone): native `dev.db` at migration 0011 with backups in Copilot session files; approved sample trip 2 (five Paris stops, two fictional bookings, EUR 690); 11 legacy orphan rows preserved. A fresh clone has no `dev.db`; create one with the README native setup.

## Decisions made
- Local model: `qwen2.5:7b-instruct` at `http://localhost:11434/v1`; native request timeout 600 seconds (default 120); Ollama context 16384 (user-approved 2026-12-04; about 5.5 GB while loaded). Vision: `qwen2.5vl:3b` (download approved 2026-12-04; 3.3 GB loaded), set via git-ignored `backend\.env` `LLM_VISION_MODEL`. No other model downloads.
- Seed runs once, preserves existing trips and never recreates a deleted sample. No fabricated model run.
- Costs use explicit token prices; unknown usage stays null. Native Ollama rates are zero; hardware/electricity costs are not measured.
- Images are validated, metadata-stripped and uncached; require `LLM_VISION_MODEL`. Routes use 2-8 stops, fixed start/open finish; route selection never saves an itinerary reorder.
- Re-import semantics: saved place wins (ID, name, location, status, user resolution kept); provenance appended; differing days flag a conflict. Exception (2026-12-02, user-approved): a saved place with status `not_found` takes the new lookup's location, status and candidates. Borderline saved matches (#6, user-approved): nearest first (distance, name similarity, id), at most 2 model questions per place, first "same" joins; `merge_places` still asks only one cluster member, so the recorded eval is unaffected. Within one import a saved place is joined by at most one new place (#8, user-approved): nearest, then most similar name, then first listed; the others become new places. Traces store full prompts/replies, on by default (`STORE_RUN_TRACES`), deleted with run/trip plus manual per-run delete, no automatic limit.
- A booking cost without a currency is shown as unconverted under `???`, never dropped from the summary.
- User accepts disclosed eval limitations only for a local demo. Gold labels remain unchanged; video review was skipped because playback failed, not passed.
- Transport (2026-12-03, user-approved): costs convert from USD to the trip currency with the static FX table, USD when no rate. Grab is a low-high range from `app/data/grab_fares.json` (third-party figures, no official rate card), only when `region` exactly names Singapore, Malaysia or Thailand; never recommended. Adding FX currencies or Grab countries needs approval; never scrape Grab.
- Journal split by month (2026-12-02): `docs/JOURNAL.md` is the index and summary table; entries go to `docs/journal/YYYY-MM.md`.

## Verified vs not verified
- 2026-12-04 after #14: backend 217 passed / 3 skips; ruff/format/mypy clean; recorded eval unchanged. Live: restarted Ollama reports context 16384 and received a whole 8,307-token synthetic prompt. Live vision (2026-12-04): a synthetic hotel confirmation PNG through `normalize_booking_image` + `build_vision_llm` + `extract_booking` on `qwen2.5vl:3b` returned dates, code, EUR 420 and type correctly in 20 s, 1 attempt (hotel name split into provider "Synthetica" and destination "Testville").
- 2026-12-03 after #13: backend 214 passed / 3 skips; ruff/format/mypy clean; recorded eval unchanged. Frontend 51 passed, lint/build clean. Browser e2e (`npm run test:e2e`) 1 passed.
- This clone (Python 3.14, Node 26), 2026-12-02 at `d0510fb`: backend 198 passed / 3 opt-in skips; ruff/format/mypy clean; recorded eval gate passed (extraction .972, geocode .868, merge .915, schema 1.000). Frontend 41 passed, lint/build clean (unchanged since the audit baseline).
- Upstream [hosted CI 46483495432](https://github.com/BengChee/AI-learning/actions/runs/46483495432) at `3a852c1` passed all jobs. Fork CI green at `13d0315` (see Current state).
- Earlier, on the previous environment: real-provider API flow passed in 538.38 seconds; SQLite integrity, migration rehearsal and Gitleaks scans passed (details in the journal).
- Branch protection on fork `master` (2026-12-03): the four CI jobs are required checks; admins bypass, so direct pushes still work; force pushes and deletion blocked. Not verified: CI on a pull request, vision through the browser upload, Docker locally, full human gold/location review, video playback, release sign-off.

## Commands
- Backend (`trip-hub\backend`): `.\.venv\Scripts\pytest -q`; `.\.venv\Scripts\ruff check .`; `.\.venv\Scripts\ruff format --check .`; `.\.venv\Scripts\mypy .`; `.\.venv\Scripts\python -m evals.run --recorded --check`.
- Frontend (`trip-hub\frontend`): `npm test`; `npm run lint`; `npm run build`; `npm run dev`. For `npm run test:e2e`, set `TRIPHUB_PYTHON` to backend venv Python; installed Chrome and free ports 8011/5181 required.
- Native backend: `$env:DATABASE_URL = "sqlite:///./dev.db"`; use venv `alembic upgrade head`, `python -m app.seed`, `python -m uvicorn app.main:app`. Stop API/back up before upgrades; full environment commands are in README.
- GitHub CLI is installed per user; in a shell that predates the install, add it to PATH with `$env:Path = [Environment]::GetEnvironmentVariable('Path','User') + ';' + $env:Path`.

## Gotchas
- Never commit `.env`, databases/backups, caches, browser outputs or personal confirmations.
- Native config reads `backend\.env`, not parent `.env`; restart the non-reloading API after code/config changes. Default-user scoping is not authentication; use synthetic data.
- SQLite FK hooks must be engine-scoped. Alembic needs separate FK-off connections and explicit `BEGIN IMMEDIATE` for safe parent-table copies. Downgrading below 0009 removes ID-reuse protection.
- Keep default tests/replay offline; oracle eval is plumbing, not model quality. Never change gold labels or weaken gates to pass. Text cache can outlive trip deletion.
- Starlette 1.2+ TestClient prefers `httpx2` (dev dependency since fork #7); `pyproject.toml` turns the httpx-fallback deprecation warning into a test error. App code still uses `httpx`.
- PowerShell: pass commit messages with `git commit -F <file>` written without a BOM; double quotes inside `-m @'...'@` break argument passing, and piping to `git commit -F -` adds a BOM.

## Next steps
1. Fork parent #1 closed by the owner's request (2026-12-04). Gitleaks action moved to v3.0.0 (Node 24, fork #15, owner-approved CI change).
2. Optional: measure saved-place matching in the eval (needs new gold cases; gold-label changes need approval).
3. Remaining gates, separately: vision through the browser upload, human gold/location review, demo video. Keep legacy orphan recovery deferred unless explicitly authorized.

## Rules to follow
- The repository `CLAUDE.md` is authoritative: skill routing per job, regression first, journal with **Skills used**, ask before schema/dependency/CI/gold-label changes, no push without explicit approval in the current conversation.
- The former Copilot rules file (`..\ideas\.github\copilot-instructions.md`) is not present in this environment; its rules as recorded here were carried into `CLAUDE.md`. Commits no longer use the Copilot co-author trailer.

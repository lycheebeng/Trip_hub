# Task List: Trip Hub V1

Plan: `plan.md` · Spec: `../SPEC.md`

## Phase 1: Foundation

- [x] **Task 1: Project scaffold and Docker Compose** (M)  _(verified natively; Docker Compose pending Docker install)_
  - Acceptance:
    - `docker compose up --build` starts `db`, `api`, `web`.
    - `GET /health` returns 200; web page loads and shows API status.
    - `.env.example` exists; `.env` is gitignored.
  - Verify: `docker compose up --build`, then `curl localhost:8000/health`; `docker compose run --rm api pytest -q` passes (one health test).
  - Dependencies: none
  - Files: `docker-compose.yml`, `Makefile`, `.env.example`, `.gitignore`, `backend/app/main.py`, `backend/Dockerfile`, `frontend/*` (scaffold)

- [x] **Task 2: Trips CRUD, API and UI** (M)  _(verified on SQLite and mocked fetch; Postgres pending Docker)_
  - Acceptance:
    - Alembic migration creates `trips` (user-scoped via `user_id`).
    - Create, list, delete trips via API and a React page.
    - React note: components, props, state, `fetch` in an effect.
  - Verify: pytest API tests; `npm test` for the trip list component; manual create/delete in browser.
  - Dependencies: 1
  - Files: `backend/app/models/trip.py`, `backend/app/api/trips.py`, `alembic/versions/*`, `frontend/src/pages/Trips.tsx`, `frontend/src/api/trips.ts`

### Checkpoint: Foundation
- [ ] Compose runs clean; tests and lint pass; trips flow works end to end; review with human.

## Phase 2: AI pipeline

- [x] **Task 3: Provider interfaces and OpenAI-compatible LLM client (Ollama default)** (M)  _(unit checks, live baseline and real-provider workflow verified; slow local inference timeout is configurable)_
  - Acceptance:
    - `LLMProvider.structured(system, user, schema)` returns validated Pydantic objects, retrying with validation errors fed back (max 2).
    - OpenAI-compatible client configured via env (`LLM_BASE_URL`, `LLM_MODEL`, `LLM_API_KEY`); responses cached by prompt hash; usage and latency recorded.
    - A fake provider for tests. (GitHub Models was retired; Ollama is the default.)
  - Verify: unit tests with fake backend and mock HTTP transport; opt-in live smoke test (`RUN_LIVE=1`).
  - Dependencies: 1
  - Files: `providers/llm.py`, `providers/openai_compat.py`, `providers/fakes.py`, `providers/factory.py`, `tests/test_llm_provider.py`, `tests/test_llm_live.py`

- [x] **Task 4: Extract stage** (M)  _(logic verified with simulated replies; real-model quality measured in Task 7)_
  - Acceptance:
    - `extract_places(source)` returns `PlaceCandidate` list with confidence; handles bullet lists, prose, tables and typos on the fixture samples.
    - Invalid LLM output triggers retry, then a clear error.
  - Verify: unit tests against recorded fixtures for 5 sample itineraries.
  - Dependencies: 3
  - Files: `pipeline/extract.py`, `pipeline/prompts.py`, `schemas/place.py`, `tests/test_extract.py`

- [x] **Task 5: Geocode stage with cache and ambiguity flags** (M)  _(live Nominatim and recorded replay verified; wrong-country guards preserve same-country intercity stops)_
  - Acceptance:
    - Nominatim client with User-Agent, 1 req/s limiter, DB cache.
    - Trip context (country, neighboring stops) disambiguates; multiple plausible candidates produce `needs_review` with the candidates listed.
  - Verify: unit tests with recorded Nominatim responses; cache-hit test; ambiguity test ("Central Station").
  - Dependencies: 3, 2 (DB)
  - Files: `providers/nominatim.py`, `pipeline/geocode.py`, `models/geocode_cache.py`, `tests/test_geocode.py`

- [x] **Task 6: Merge and dedupe stage** (M)  _(rules unit-tested; thresholds untuned until Task 7)_
  - Acceptance:
    - Dedupes across sources by geo distance + name similarity; borderline pairs go to LLM adjudication.
    - Output keeps provenance per source and flags day conflicts.
  - Verify: unit tests for exact dupes, near dupes, different places with similar names, and conflicts.
  - Dependencies: 4, 5
  - Files: `pipeline/merge.py`, `tests/test_merge.py`

- [x] **Task 7: Eval harness, dataset and baseline** (M)  _(live Qwen baseline recorded on 2026-11-29: extraction F1 0.972, geocode 0.868, merge F1 0.915, schema 1.000; report and LLM recordings included; human Pipeline review remains pending)_
  - Acceptance:
    - 15-25 labeled itineraries with gold places and coordinates.
    - `make eval` computes extraction F1, geocode accuracy (500 m), merge pairwise F1, schema-valid rate, cost and latency; writes a Markdown report to `evals/results/`.
    - Supports comparing two models via config.
  - Verify: `make eval` runs on fixtures without keys; baseline report committed with an error analysis.
  - Live report: `backend/evals/results/qwen2.5_7b-instruct.md`. Reused existing caches; gold-label and wrong-location risks documented. Tokens/latency reported; electricity/hardware costs not measured.
  - Dependencies: 4, 5, 6
  - Files: `evals/data/*`, `evals/run.py`, `evals/metrics.py`, `evals/results/baseline.md`, `Makefile`

### Checkpoint: Pipeline
- [ ] Pipeline runs end to end on fixtures; baseline eval reported; targets met or gaps documented; review with human. _(live baseline now recorded; human review pending, especially confident wrong-location matches)_

## Phase 3: Product features

- [x] **Task 8: Import flow API and review UI** (M)  _(isolated browser flow and real-provider API workflow passed; human review remains open)_
  - Acceptance:
    - `POST /trips/{id}/import` accepts N sources and runs the pipeline; saves places and a run record.
    - UI: paste sources, see merged list grouped by day, resolve flagged ambiguities, save.
    - React note: controlled inputs, lifting state up.
  - Verify: integration test with fixtures; Vitest test for ambiguity resolution; manual flow.
  - Dependencies: 6, 2
  - Files: `api/imports.py`, `models/place.py`, `frontend/src/pages/Import.tsx`, `frontend/src/components/PlaceList.tsx`

- [x] **Task 9: Map view** (S)  _(render tests, isolated Chrome workflow, markers and responsive layouts verified)_
  - Acceptance: Leaflet map shows saved places with day-coloured markers and detail popups; flagged places are visually distinct.
  - Verify: Vitest render test; manual check on seed trip.
  - Dependencies: 8
  - Files: `frontend/src/components/TripMap.tsx`, `frontend/src/pages/Trip.tsx`

- [x] **Task 10: Transport recommendations** (M)  _(unit/browser checks and live OSRM verified; live ORS remains unverified and optional)_
  - Acceptance:
    - OpenRouteService client (driving/walking/cycling) with cache.
    - For consecutive stops: options with distance, duration and estimated cost; one recommended with a short rationale; transit marked approximate.
    - Shown in the UI between stops.
  - Verify: unit tests with recorded responses; Vitest for the display.
  - Dependencies: 9
  - Files: `providers/ors.py`, `api/transport.py`, `frontend/src/components/Legs.tsx`

- [x] **Task 11: Booking parsing** (M)  _(text/PDF plus validated PNG/JPEG/WebP; images require LLM_VISION_MODEL; live vision blocked by the no-model-download constraint)_
  - Acceptance:
    - Paste or upload (text, PDF, image) a flight or hotel confirmation; extractor returns a structured booking (type, provider, dates, locations, code, cost).
    - Bookings appear on the trip timeline; bad parses are editable.
  - Verify: unit tests on 4 sample confirmations; upload integration test.
  - Dependencies: 3, 8
  - Files: `pipeline/bookings.py`, `models/booking.py`, `api/bookings.py`, `frontend/src/pages/Bookings.tsx`

- [x] **Task 12: Expenses tab** (M)  _(hand-calc on test data; static illustrative FX rates)_
  - Acceptance:
    - Manual expenses plus booking costs; totals by category, day and currency; converted to home currency using a static rates file.
  - Verify: unit tests for totals and conversion (matches a hand calculation on the seed trip); Vitest for the table.
  - Dependencies: 11
  - Files: `models/expense.py`, `api/expenses.py`, `lib/fx.py`, `frontend/src/pages/Expenses.tsx`

### Checkpoint: Features
- [x] **Follow-up: Top-three driving routes** (approved scope: `SPEC-route-recommendations.md`)
  - [x] Backend: validate 2–8 trip-owned mapped places and a selected start; compare every order with directed driving costs; return up to three fastest feasible routes and explicit estimate flags.
  - [x] Frontend: place/start selection, loading/errors, ranked stop lists with time/distance; recommendations never reorder the itinerary.
  - [x] Verify: backend 133 passed / 1 skipped; frontend 27 passed; lint/type/build checks clean. Isolated React-to-FastAPI browser flow and live OSRM smoke with five public landmarks passed; journal/handoff updated.
- [x] **Follow-up: Selected-route transport** (2026-11-30): route-card selection refreshes Getting around with that route's ordered stops and per-leg mode recommendations; loading/error/retry, stale-request cancellation and reset to itinerary order. Backend 143 passed / 1 skipped, frontend 31 passed, lint/format/types/build clean; isolated-browser rapid switching and responsive checks passed.
- [ ] Full flow on the seed trip: import, map, transport, bookings, expenses; all tests and lint pass; review with human. _(automated browser and live-provider flows passed on a new trip; live re-import into a copy of the populated sample added no duplicates (#9); human review still pending)_
- [x] React UI refresh (2026-11-30): shared visual styles, trip library, responsive itinerary/map, booking/expense presentation, accessible controls and keyboard skip link. Frontend 20 tests, lint/build and isolated-Chrome layout checks passed; browser data was synthetic, so the full live-data checkpoint above remains open.
- [x] Map mouse-wheel zoom (2026-11-30): scroll up to zoom in and down to zoom out over the map; normal page scrolling elsewhere. Regression test, 21 frontend tests, lint/build and isolated-Chrome wheel checks passed.

## Phase 4: Showcase

- [x] **Task 13: Seed data and run records view** (S)  _(clean native checkout, SQLite migration/seed/API and real browser passed; fresh Compose remains unverified)_
  - Acceptance: first start loads a sample trip with itineraries and bookings; a page lists pipeline runs with model, tokens, latency and cost.
  - Verify: fresh `docker compose up` shows the seeded trip; run page renders.
  - Dependencies: 12
  - Files: `backend/app/seed.py`, `frontend/src/pages/Runs.tsx`

- [x] **Task 14: README, architecture diagram, CI, demo** (M) _(deliverables implemented; clean native checkout verified; hosted CI and Compose acceptance remain open below)_
  - Acceptance:
    - README: quickstart, architecture diagram, eval table, cost per import, design decisions, demo video link.
    - GitHub Actions runs backend and frontend tests and lint, the fixture eval with a regression threshold, and a secret scan.
  - Verify: CI green on a PR; clean clone follows README successfully.
  - Dependencies: 13
  - Files: `README.md`, `docs/architecture.md`, `docs/demo.webm`, repository-root `.github/workflows/trip-hub-ci.yml`

### Verification and remaining gates (2026-12-01)
- [x] Native checks: backend 168 passed / 3 opt-in skips; frontend 34 passed; lint/format/types/build clean; npm audit zero findings; recorded eval gate passed without changing gold labels.
- [x] Clean local checkout: fresh dependency installation, migrations, sample EUR 690, API readiness, backend/frontend checks and complete Chrome workflow passed. Browser fixture concurrency regression also passed.
- [x] Real-provider API workflow: three-source Qwen/Nominatim import, five expected Paris locations within 500 m, all 24 route orders, three selections with matching transport, unchanged itinerary, two bookings, EUR 690 and run history; passed in 538.38 seconds with an explicit 600-second model-request timeout.
- [x] Existing native app upgraded to migration 0008 after a verified SQLite backup; all existing trip/place/run/booking/expense values preserved. API 8000 and UI 5173 are reachable.
- [x] Docker/Compose/PostgreSQL seed, migrations and cascade smoke, including container checks: passed in hosted CI run [46483495432](https://github.com/BengChee/AI-learning/actions/runs/46483495432) at `3a852c1`. Docker remains unavailable locally; no machine-wide installation.
- [x] Hosted GitHub Actions green: backend, frontend, Compose and secrets jobs all passed in run 46483495432, verified 2026-12-01.
- [x] Required branch-protection checks (2026-12-03, fork `master`): backend, frontend, compose and secrets required; admins may bypass (user choice); force pushes and deletion blocked.
- [x] Live vision extraction (2026-12-04): `qwen2.5vl:3b` installed via `backend\.env`; a synthetic booking image was read correctly.
- [x] Human sample walkthrough (2026-12-01): itinerary/map/pins/responsive layout, route ranking/selection/reset, and booking details/EUR 690 expense presentation passed. This did not cover a new import or establish model quality.
- [ ] Full human review of gold labels, flagged places and release readiness. The user accepts disclosed evaluation limitations for the local demo only; no gold-label edits or release approval.
- [x] ~~Human video review~~: dropped by the user on 2026-12-04 (not needed). Not passed.
- [x] Native data-integrity safeguards (2026-12-01): reproduced missing cascades/stale-place inheritance; enabled SQLite foreign keys per application connection and added migration 0009 for non-reusing trip IDs above all orphan references. Backend 175 passed / 3 opt-in skips; lint/format/types and isolated browser workflow passed. Rehearsed and applied locally after a verified backup, preserving every row in all eight application tables and all 11 existing orphan rows. API restarted; sample remains five Paris stops, two bookings and EUR 690.
- [ ] Legacy orphan recovery: preserved unchanged by explicit user decision. Any restoration, reassignment or deletion needs separate approval; preventive safeguards do not recover historical trip metadata.

### Known original-spec gaps
- [x] Full stored prompts and per-stage debugging outputs (#1). Extract, geocode and merge-adjudication traces (#6, #7; migration 0010) with manual per-run deletion (#8). Live re-import showed all three stages (#9).
- [x] Dedupe against already saved places when importing into a populated trip. Obvious duplicates join the saved place (#3); borderline pairs are adjudicated and differing days flagged (#4); runs record new vs matched counts (#5, migration 0011). Live re-import into a copy of the sample: 4 matched, 1 new, stops/bookings/EUR 690 kept (#9). Limit: saved-pair adjudication quality is not in the eval.

### Checkpoint: Complete
- [ ] All spec success criteria met; no secrets in the repo; ready to publish.

### Fork audit follow-ups (2026-12-02, `lycheebeng/Trip_hub` issues)
- [x] #2 Geocoder failure no longer aborts an import; a not-found saved place fills in on re-import (`2c33687`, `a950676`).
- [x] #3 Booking cost without a currency listed as unconverted, not dropped (`52ecaa4`).
- [x] #4 One shared trip-ownership check (`44ab015`).
- [x] #5 PDF parsing off the event loop; settings import at the top (`118678d`).
- [x] Reviewed with `agent-skills:code-review-and-quality`; pushed to `origin/master` at `d0510fb` with user approval. Backend 198 passed / 3 opt-in skips; recorded eval unchanged.
- [x] #6 Borderline saved matches: nearest first, at most 2 questions (revised option A, user-approved after an adversarial review).
- [x] #8 A saved place is joined by at most one place per import; best claim wins, others are new (option B, user-approved).
- [x] #7 Test client on `httpx2` (approved dev dependency); deprecation warning is now a test error.
- [x] GitHub Actions on the fork: first run (manual dispatch) green at `13d0315`, all four jobs ([run 46903292576](https://github.com/lycheebeng/Trip_hub/actions/runs/46903292576)). After the owner confirmed workflows, push `6185d47` (2026-12-03) started CI on its own: all four jobs green (run 46935375781).

### Trip enhancements (2026-12-03, spec `SPEC-trip-enhancements.md`, fork issues)
- [x] #9 Import: remove a source box (at least one remains).
- [x] #10 Country field with type-ahead and currency auto-fill.
- [x] #11 Map frames the trip's country when it has no mapped places.
- [x] Checkpoint: all gates green after #9-#11 (browser e2e included).
- [x] #12 Transport costs in the trip's currency.
- [x] #13 Grab fare range (SG/MY/TH). Depends on #12.
- [x] Checkpoint: all gates green; review with `agent-skills:code-review-and-quality`; journal; no push without approval. _(push pending user approval)_

### #17 Trip workspace redesign (spec `SPEC-trip-workspace-redesign.md`, plan in `plan.md`)
Each slice starts with a failing test (`mattpocock-skills:tdd`). Verify each one with `npm test`, `npm run lint` and `npm run build` in `frontend/`.

- [x] **0. Direction contract** (XS, no code)
  - Write `impeccable surface-brief` with THESIS, OWN-WORLD, STORY, FIRST VIEWPORT, FORM (`seed:450e0221fc6cbba9`) and the FINISH line; read `reference/craft-floor.md`.
  - Done when: the brief exists under `.impeccable/` (gitignored); nothing goes into source.
- [x] **1. Tabs and hash state** (M) · Files: `pages/Trip.tsx`, `pages/Trip.test.tsx`, `App.css`
  - The trip shows a tablist with Plan · Bookings · Expenses · AI runs, ARIA tabs and arrow keys. One panel is visible; the others stay mounted but `hidden`. The old anchor nav is removed.
  - `#plan`, `#bookings`, `#expenses` and `#ai-runs` set the tab, and reload and back/forward restore it. A non-tab hash on load means Plan; after load, a non-tab hash such as `#workspace` leaves the tab unchanged.
  - The map mounts only while Plan is active. Existing Trip tests are updated only to click the tab.
- [x] **2. Import on demand, no tokens** (S) · Files: `pages/Import.tsx`, `pages/Import.test.tsx`
  - With no places, the form shows. With places, an "Add itinerary" button opens it, and Close or a successful import hides it.
  - The success notice has no token count and links to `#ai-runs`. Review and merge behaviour stay the same.
  - Done when: no "tokens" or cost text appears outside the AI runs panel (checked in a Trip test).

#### Checkpoint A: behaviour
- [x] All frontend gates green; manual pass in `npm run dev`; review with the user.

- [x] **3. Station Wayfinding tokens and shell** (M) · Files: `index.css`, `App.css`
  - Custom properties set the palette (navy, white, signal yellow, red, teal), one type scale and one spacing rhythm.
  - The header becomes a navy sign bar, and the Expenses total uses yellow. Existing rules use the tokens instead of literals.
  - Done when: text contrast reaches AA for the token pairs used.
- [x] **4. Shared day colour** (S) · Files: new `src/dayColors.ts` and `dayColors.test.ts`, `components/TripMap.tsx`
  - `dayColor` is exported from one module. TripMap markers and legend use it, and a test pins day → colour.
- [x] **5. Line-and-stop PlaceList** (M) · Files: `components/PlaceList.tsx`, `PlaceList.test.tsx`, `App.css`
  - Each day is a line in `dayColor(day)` with places as ordered stops.
  - Flagged places keep a visible marker that isn't colour alone, and the existing resolve and remove controls are unchanged.

#### Checkpoint B: visual core
- [x] Gates green; run `impeccable detect --json` on the changed files; review with the user.

- [x] **6. Plan layout** (S) · Files: `pages/Trip.tsx`, `App.css`
  - Summary counts sit under the title. The left column holds the itinerary, Best routes and Getting around; the right column holds a sticky map.
  - The columns stack on narrow screens, with no horizontal overflow at 390 px.
- [x] **7. Short welcome** (S) · Files: `App.tsx`, `App.test.tsx`, `App.css`
  - With no trip selected, the page shows a short welcome with "Create a trip" pointing to `#trip-name`, and the planning steps are removed.
- [x] **8. Finish** (M)
  - Run `impeccable first-viewport` at 1440x900 into `.impeccable/review`.
  - Run the `impeccable-finish-reviewer` agent and then the `impeccable-documenter` agent, which writes DESIGN.md and design.json.
  - Re-critique with no P0/P1 except F1.
  - Run the backend gates and `python -m evals.run --recorded --check`.
  - Write the journal entry (`docs/journal/2026-12.md` and a `JOURNAL.md` row) and set the spec to `Status: implemented`.
  - Review with `code-review-and-quality`, then make one commit `Fixes #17`.

#### Checkpoint C: complete
- [x] All spec success criteria met; the commit is local; no push without approval. _(backend pytest: 1 environmental failure from the local `.env`, see journal)_

### #18 Leg labels on the Plan list (fork #18, spec `SPEC-leg-labels.md`)
- [x] **1. PlaceList shows leg labels** (S) · Files: `components/PlaceList.tsx`, `PlaceList.test.tsx`, `App.css`
  - "mode · N min" at the foot of a stop with a leg to the next same-day stop; none for missing legs or across days.
- [x] **2. Wire legs from Getting around** (S) · Files: `components/GettingAround.tsx`, `pages/Trip.tsx`, `pages/Import.tsx`, `Trip.test.tsx`
  - Itinerary-order legs reach the Plan list without a second fetch; a selected route does not change them.
- [x] **3. Finish**: frontend gates and Playwright flow green; journal; one commit `Fixes #18`.

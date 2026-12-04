# Project Journal

Each new entry includes **Skills used**: name the skills actually invoked or
applied for that task, distinguishing newly invoked skills from previously loaded
skills reused in the session. Do not list skills merely because they were
available or infer unverified historical usage.

## Summary
| Date | Title | Key decision |
|---|---|---|
| 2026-11-27 | Task 1: Project scaffold and Docker Compose | FastAPI + React (Vite/TS) + Postgres in Docker Compose |
| 2026-11-27 | Task 2: Trips CRUD, API and UI | User-scoped trips table; SQLite in-memory for API tests, Vitest + mocked fetch for UI |
| 2026-11-27 | Pivot: GitHub Models retired, use Ollama | Provider-agnostic OpenAI-compatible client, local Ollama default |
| 2026-11-27 | Task 3: Provider interfaces and LLM client | Layered backend: transport, caching, schema validation with retry |
| 2026-11-27 | Task 4: Extract stage | One LLM call per source; place schema with confidence and verbatim mention |
| 2026-11-27 | Task 5: Geocode stage | Deterministic tool call with DB cache; ambiguity flagged, never silently chosen |
| 2026-11-27 | Task 6: Merge and dedupe | Rules decide clear cases; LLM adjudicates only borderline pairs |
| 2026-11-27 | Task 7: Eval harness (partial) | Gold dataset + metrics + oracle plumbing check; live baseline pending |
| 2026-11-27 | Task 8: Import flow API and review UI | Pipeline behind one endpoint; ambiguity resolved by the user; every run recorded |
| 2026-11-27 | Task 9: Map view | react-leaflet CircleMarkers coloured by day; flagged places get a bigger dashed black ring |
| 2026-11-27 | Task 10: Transport recommendations | ORS for drive/walk/cycle, transit estimated and marked approximate; rule-based recommendation |
| 2026-11-27 | Task 11: Booking parsing | One LLM call per confirmation into a typed schema; text and PDF supported, images rejected; edits mark a booking human-checked |
| 2026-11-27 | Task 12: Expenses tab | Booking costs merged with manual expenses at read time; static USD-based rates; unknown currencies excluded and flagged |
| 2026-11-29 | Task 7: Live Qwen baseline | Local Ollama + Nominatim meet aggregate targets; cached rerun, label quality and wrong-location risks documented |
| 2026-11-30 | React UI refresh | Keep React and existing APIs; introduce a consistent travel workspace with responsive layouts and visible review states |
| 2026-11-30 | Map mouse-wheel zoom | Enable Leaflet's existing wheel handler at the user's request; preserve page scrolling outside the map |
| 2026-11-30 | Top-three driving routes | Exhaustively rank 2–8 selected places with a fixed start using cached directed travel times; recommendations do not alter the itinerary |
| 2026-11-30 | Selected-route transport | Keep route selection in UI state and refresh Getting around with validated ordered IDs; ignore superseded requests |
| 2026-11-30 | Geocoding context guard | Flag remote unqualified matches before single-result/prominence selection; include trip region in queries |
| 2026-11-30 | Task 13a: First-start sample | Synthetic Paris trip; durable initialization marker prevents recreation after deletion |
| 2026-11-30 | Task 13b: Run history | Persist configured cost estimates; paginated scoped history with honest unknowns and retries |
| 2026-11-30 | Booking expense refresh | Notify on successful mutations; refresh totals without discarding the expense draft |
| 2026-11-30 | Booking images | Validate and strip metadata before uncached vision calls; explicit missing-model error |
| 2026-12-01 | Pivot: Preserve intercity geocoding | Recorded replay caught an overstrict distance guard; consistent neighbour country preserves legitimate stops |
| 2026-12-01 | Task 14a: Recorded regression gate | Replay actual captured responses without network fallback; require original targets and no baseline drop |
| 2026-12-01 | Pivot: Slow local inference timeout | Keep the 120-second default; allow an explicit finite timeout for slower installed models |
| 2026-12-01 | Task 14b: Browser smoke and demo | Real React/API flow with isolated synthetic providers; production preview avoids the existing Vite dev lock |
| 2026-12-01 | Task 14c: CI and container checks | Pinned read-only Actions, offline quality gates and a separate fresh Compose/PostgreSQL smoke |
| 2026-12-01 | Pivot: Browser fixture transaction isolation | Serialize sessions on the fixture's single SQLite connection; never hide races with retry or slow motion |
| 2026-12-01 | Completion-pass verification and handoff | Native clean checkout and real-provider flow passed; preserve data and keep external/spec gaps explicit |
| 2026-12-01 | Human review and sample preparation | Sample UI walkthrough passed; gold/location and video review deferred; preserve orphan records and track ID-reuse risk |
| 2026-12-01 | Native SQLite integrity safeguards | Enable connection-scoped foreign keys; reserve orphan-referenced trip IDs without changing legacy rows |
| 2026-12-01 | Journal skill tracking | Record actual skill usage per task; repository-only convention |
| 2026-12-01 | Publication preparation | User authorized existing origin/master; separate implementation and documentation commits |
| 2026-12-01 | Publication verification and compact handoff | Remote matches 3a852c1; all hosted CI jobs passed; preserve remaining approval gates |
| 2026-12-02 | Geocoder failure no longer aborts an import (#2) | A failed lookup marks one place not found; the import, run and trace are still saved |
| 2026-12-02 | Booking cost without currency stays visible (#3) | List it as unconverted under a "???" marker instead of dropping it from the summary |
| 2026-12-02 | One shared trip-ownership check (#4) | `app.api.get_owned_trip` is the single place auth will later change |
| 2026-12-02 | PDF parsing off the event loop; settings import (#5) | Parse PDFs in the thread pool like images; imports at the top |
| 2026-12-02 | Review of #2-#5; unlocated saved places fill in on re-import | A not-found saved place takes the new lookup; located places still win |
| 2026-12-02 | Journal split by month; handoff and todo refreshed | JOURNAL.md is the index; entries in journal/YYYY-MM.md, moved verbatim |
| 2026-12-02 | Test client on httpx2 (#7) | Add the package Starlette names; make the fallback warning a test error |
| 2026-12-02 | Adversarial review of #6 options | Limit option A to saved-place matching, fixed order, 2 calls; merge stage and eval unchanged |
| 2026-12-02 | Borderline saved matches: nearest first, two questions (#6) | Ask in a fixed order and stop at the first "same"; cap the cost and the wrong-merge risk |
| 2026-12-02 | One saved place joined at most once per import (#8) | Best claim wins; a duplicate is better than a silently swallowed place |
| 2026-12-02 | First CI run on the fork | Started manually; all four jobs green at 13d0315 |
| 2026-12-03 | Branch protection on fork master | Require the four CI checks; admins bypass so direct pushes still work |
| 2026-12-03 | Push-triggered CI confirmed | Owner confirmed workflows; push of 6185d47 ran CI on its own, all green |
| 2026-12-03 | Trip enhancements spec and plan | Fork issues #9-#13; Grab range from guides, browser country names |
| 2026-12-03 | #9 Remove a source box | At least one box stays; labels renumber |
| 2026-12-03 | #10 Country field and currency auto-fill | Browser country names; only FX-table currencies fill in |
| 2026-12-03 | #11 Map frames the trip's country | Box from the cached Nominatim lookup; world view on failure |
| 2026-12-03 | Checkpoint after #9-#11 | Browser e2e green; country bounds reply null, not 404 |
| 2026-12-03 | #12 Transport costs in the trip's currency | Static FX conversion in the API; USD when no rate |
| 2026-12-03 | #13 Grab fare range (SG/MY/TH) | Checked-in fare table; range converted to trip currency, never recommended |
| 2026-12-03 | Checkpoint after #12-#13 | Review approved; comment fix; README, HANDOFF and spec status updated |
| 2026-12-04 | #14 Long itineraries cut off by Ollama's 4k context | `OLLAMA_CONTEXT_LENGTH=16384`; cut-off now an explicit LLMError |
| 2026-12-04 | #15 Gitleaks action v3 (Node 24) | Pinned to the v3.0.0 commit; parent #1 closed on request |
| 2026-12-04 | Vision model installed | `qwen2.5vl:3b` via `backend\.env`; live synthetic booking image read correctly |
| 2026-12-04 | #16 Confirm before deleting a trip | Inline confirm with Cancel focused; UI critique P0 (F2) |
| 2026-12-04 | #17 Trip workspace redesign (Station Wayfinding) | Tabs + hash, navy/signal tokens, day line-and-stop list, sticky map, short welcome; leg labels deferred to #18 |
| 2026-12-04 | #19 Vision test leaked local .env | Test sets `llm_vision_model=""` itself; pytest green with or without `.env` |
| 2026-12-04 | #17 follow-up: CI e2e after tabs | Playwright flow opens each tab before checking it; passes locally |
| 2026-12-04 | #18 Leg labels on the Plan list | Stops show "mode · N min" to the next same-day stop from Getting around's legs; no second fetch |

## Entries

Entries live in monthly files, oldest first. New entries go at the end of the
current month's file, and each also gets a row in the summary table above.

- [November 2026](journal/2026-11.md): Tasks 1-13, live baseline, UI refresh, routes
- [December 2026](journal/2026-12.md): Task 14, SQLite integrity, publication,
  spec-gap tickets, move to Claude Code and the fork audit

Ticket numbers: entries before "Move to Claude Code" (2026-12-02) refer to
issues on upstream `BengChee/AI-learning`; later entries refer to the fork
`lycheebeng/Trip_hub`, whose numbering restarts at #1.

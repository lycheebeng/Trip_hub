# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Independent travellers who plan their own trips. They collect itineraries from blogs, friends, guides and booking emails, and want one reviewed plan instead of scattered notes. Planning happens mostly at a desk before the trip; during the trip they check the plan on a phone.

## Product Purpose

Trip Hub turns several messy travel itineraries into one reviewed place list, map and travel plan, and keeps bookings and expenses in the same trip workspace. Success: a traveller pastes or uploads their sources, reviews what was found, and ends up with a plan they trust and can follow on the road.

## Positioning

- **Merges many messy sources:** text, PDFs and booking images from several itineraries become one de-duplicated place list; borderline matches are put to the traveller before anything is saved.
- **Plan and money in one place:** places, getting-around options with costs, bookings and expenses, shown in the trip's currency.
- **Transparent AI:** every model run can be inspected (prompts, replies, token use, cost) and its stored trace deleted.
- **Local and private:** runs on the traveller's machine with a local model (Ollama); bookings never have to leave it. Hosted OpenAI-compatible providers are optional.

## Operating Context

- Desk: creating a trip, importing itineraries (several source boxes, PDF or image upload), reviewing extracted places and merge decisions, adding bookings and expenses.
- Phone, during the trip: opening a trip, reading the day-by-day places, map and getting-around options, logging an expense.
- Imports with a local model can take minutes.

## Capabilities and Constraints

- Trips with country and home currency; places grouped by day on a map (OpenStreetMap tiles); legs between places with walk/cycle/transit/drive and Grab fare ranges where supported; route planning.
- Bookings from text or upload (vision model), editable; expenses by category with currency conversion from stored rates (no live FX).
- Import runs with history and an inspectable, deletable trace.
- Single user, no login: default-user scoping is not authentication.
- Stack: React 19 + TypeScript (Vite) frontend, FastAPI backend, PostgreSQL or SQLite.
- Undecided: where developer-facing run details (tokens, cost) sit in the traveller UI; the redesign may move them.

## Evidence on Hand

- Synthetic demo trip (Paris weekend: five places, two fictional bookings, EUR 690 of expenses) seeded on first start.
- `../docs/demo.webm`: a 10-second recording of the real flow with synthetic providers.
- No real users, testimonials, metrics or press exist; do not invent them. All data in the product and its docs is synthetic.

## Product Principles

1. The traveller reviews before anything is saved; the AI proposes, the person decides.
2. One trip, one workspace: plan, movement and money belong together.
3. Show the machinery honestly when asked, keep it out of the way when not.
4. Destructive actions are confirmed and say what they remove.
5. The desktop web version comes first; phone use mid-trip is a later goal (on hold since 2026-12-04).

## Accessibility & Inclusion

Phone use during the trip is a confirmed goal but on hold: current work targets the desktop web version, without breaking the existing small-width layout. No formal standard was chosen; the existing UI already uses labelled controls, keyboard paths and `role="status"`/`role="alert"` messaging, which future work should keep.

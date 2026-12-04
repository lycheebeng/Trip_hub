# Spec Delta: Trip workspace redesign (desktop web), Station Wayfinding

Status: implemented (2026-12-04); fork issue #17. Leg mode/time labels deferred to #18; mobile (F1) still deferred.

## Objective
The trip view is one long page with a non-sticky section nav (UI critique F3), and
developer details (tokens, cost) show in the traveller flow (F7). Rebuild the trip
workspace as tabs by job, in a new visual world, so a traveller opening a trip knows
where everything is at once. Desktop web first; phone layout is on hold (F1 deferred,
PRODUCT.md principle 5). Decisions come from the confirmed `/impeccable shape` brief
(2026-12-04): structure "tabs by job", import "inside Plan, on demand", AI details
"AI runs view only", world "Station Wayfinding".

## Current behavior
- `App.tsx`: header (brand, nav, API status), Trips sidebar, `main#workspace`;
  welcome panel and planning steps when no trip is selected, else `<Trip>`.
- `pages/Trip.tsx`: anchor nav (Itinerary, Map, Best routes, Transport, Bookings,
  Expenses, Run history), summary counts, then every section stacked: Import (which
  owns the place list and renders `PlaceList`), map, RoutePlanner, GettingAround with
  "Use itinerary order", Bookings, Expenses, Runs.
- Import's success notice shows the run's token count; Runs shows tokens and cost.
- Day colours live in `TripMap.tsx` (`DAY_COLORS`); `PlaceList` groups places by day.

## New behavior
### Structure
- Trip workspace = trip title + a tab list: **Plan · Bookings · Expenses · AI runs**
  (ARIA tabs: `role="tablist"`, arrow-key navigation, one panel visible).
- The active tab is kept in the URL hash (`#plan`, `#bookings`, `#expenses`,
  `#ai-runs`); loading or back/forward restores it; an empty or
  non-tab hash on load = Plan. After load, only those four hashes change the tab; any
  other hash (skip link `#workspace`, `#trips`, `#trip-name`, `#transport`) leaves
  the current tab alone, so in-page anchors keep working.
  Switching trips keeps the current tab.
- **Plan**: left column = the day line diagram (below), Best routes and Getting
  around (with "Use itinerary order"); right column = the map, sticky while the left
  column scrolls. Summary counts (places, on map, to review) sit under the title.
- **Add itinerary** button at the top of Plan opens the import form (sources, upload,
  Import places) in place; closing it or a finished import returns to the plan.
  A trip with no places shows the import form as Plan's content, no button needed.
  Review of extracted places and borderline merges is unchanged.
- **Bookings / Expenses**: existing features, unchanged behaviour, one per tab.
- **AI runs**: the existing run history and traces. Tokens, cost and trace appear
  only here; Import's success notice drops the token count and links to AI runs.
- No trip selected: a short welcome with "Create a trip" pointing at the trip form;
  the long planning-steps panel is removed.

### Visual world (Station Wayfinding)
- Navy sign bar for the app shell; white work areas; signal yellow for the primary
  highlight and the Expenses total; red and teal as state and accent colours.
- System grotesk stack, bold for headings and stop names; one type scale and one
  spacing rhythm, defined as CSS custom properties in `index.css`/`App.css`.
- Signature move: the Plan place list is drawn as a line-and-stop diagram. Each day
  is a vertical line in its day colour, each place a stop on it, legs between stops.
  The same colours drive the map markers and legend (one shared day-colour source).
- Flagged places (not found, day conflict) keep a visible, non-colour-only marker.
- Standard controls throughout (buttons, tabs, inputs); no fake signage widgets.

## Success criteria
- Opening a trip shows the tab list with Plan selected; the old anchor nav is gone.
- Clicking each tab shows only its panel; the hash updates; reloading with `#expenses`
  opens Expenses; arrow keys move between tabs.
- Plan with places shows days with their places in order plus the map; "Add
  itinerary" reveals the import form; Plan with no places shows the form directly.
- Importing still updates the plan and the map, and bumps the AI runs list.
- No token or cost text appears outside the AI runs tab.
- Map markers, legend and Plan day lines use the same colour for the same day
  (tested through one exported day-colour function).
- Delete-trip confirm (#16), bookings, expenses, routes, getting-around and run-trace
  behaviour unchanged: existing tests pass, updated only for the new navigation.
- Desktop render at 1440x900 reviewed with `impeccable first-viewport`; no horizontal
  overflow at 390 px wide (layout may stack; phone design itself is deferred).
- Gates green: `npm test`, `npm run lint`, `npm run build`; backend pytest/ruff/
  format/mypy and `python -m evals.run --recorded --check` (unchanged backend).
- `impeccable detect --json` run on changed files; mechanical findings fixed.
- Re-critique has no P0/P1 except the deferred F1.

## Commands
```
cd trip-hub/frontend
npm test            # vitest run
npm run lint        # oxlint
npm run build       # tsc -b && vite build
npm run dev         # local check
```

## Project structure (touched)
- `src/App.tsx`, `src/App.css`, `src/index.css`: shell, tokens, welcome.
- `src/pages/Trip.tsx`: tabs, hash state, Plan layout.
- `src/pages/Import.tsx`: split the form (on demand) from the place list it owns.
- `src/components/PlaceList.tsx`, `TripMap.tsx`: line diagram, shared day colours.
- Tests next to each file (`*.test.tsx`), Vitest + Testing Library.

## Code style
Follow the existing files: function components, local `useState`, no new state
library, no router; plain CSS with custom properties.

## Boundaries
- Always: regression test first per slice (mattpocock-skills:tdd); keep labelled
  controls, keyboard paths and `role="status"`/`role="alert"`; read Impeccable's
  craft-floor before UI edits.
- Ask first: any new dependency (a router, font package, icon set), API or schema
  change, CI change.
- Never: push without approval; commit `.impeccable/` working files, screenshots or
  browser outputs; real user data.

## Out of scope (deferred)
- Phone layout and mid-trip phone flows (F1): on hold per user, 2026-12-04.
- Putting the selected trip in the URL: not asked for.
- P2/P3 critique items not covered by the new structure.
- DESIGN.md is written at the finish by Impeccable's documenter, not before.

## Open questions
- None blocking. Assumed: hash-based tab URLs (no router dependency); the map stays
  only in Plan, not in other tabs.

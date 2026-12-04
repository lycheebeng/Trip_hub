# Spec Delta: Leg labels on the Plan list (fork #18)

Status: implemented (2026-12-04)

## Objective
The #17 line diagram ("legs between stops", `SPEC-trip-workspace-redesign.md`) draws each
leg as a line in the day colour but says nothing about it. Show the recommended mode and
time on each leg, e.g. "cycle · 9 min", so the itinerary reads like a route.

## Current Behavior
`PlaceList` draws stops and rails only. Leg data exists only inside Getting around, which
fetches `listLegs` for the itinerary order (or a selected route).

## New Behavior
- Getting around reports the itinerary-order legs it fetched to `Trip`; `Trip` passes them
  through `Import` to `PlaceList`. No second fetch.
- A stop with a leg to the next stop in the same day shows, at its foot along the rail,
  "<recommended mode> · <minutes> min", with "To <next place>:" for screen readers.
- Legs are matched to the place list by content (ids, coordinates, days), so a rebuilt
  list with the same places keeps its labels.
- No label when: the leg is missing (unmapped stop, first stop of a day, legs not loaded or
  failed), the leg has no recommendation, or the legs belong to an older place list.
- Selecting a ranked route does not change the labels; they describe itinerary order.

## Success Criteria
- PlaceList test: labels appear in itinerary order with the right mode and minutes.
- PlaceList test: a day with no legs shows no labels; no label crosses a day boundary.
- Trip test: legs loaded by Getting around appear on the Plan list.
- Frontend test/lint/build and the Playwright flow stay green. No backend or API change.

## Boundaries
No new API, dependency or schema. Costs and alternative modes stay in Getting around.

## Out of Scope (Deferred)
- Labels for a selected ranked route's order: the list shows itinerary order, not the route.

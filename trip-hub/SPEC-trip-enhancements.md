# Spec Delta: Country field, removable sources, Grab estimate, local-currency costs

Status: approved (2026-12-03); tracked in fork issues #9-#13

## Objective
Small usability changes requested by the user:
1. Trips: the "Region" field becomes "Country", with a type-ahead list of countries that still accepts any typed text. Choosing a country fills in its currency. When a trip with a country has nothing on its map yet, the map shows that country.
2. Import: a source box added by mistake can be removed; at least one box always remains.
3. Getting around: costs are shown in the trip's currency, and in countries where Grab operates each leg also shows an estimated Grab fare range.

## Current behavior
- `Trips.tsx` has a free-text "Region" input stored in `trip.region` (API and DB field `region`, max 200 chars) and a free 3-letter "Currency" input stored in `trip.home_currency` (default USD). The import pipeline passes `region` to geocoding as context; expense totals use `home_currency`.
- `Import.tsx` keeps `sources: string[]`; "Add another source" appends a box; there is no way to remove one.
- `pipeline/transport.py` builds walk / cycle / drive (own car, USD 0.15 per km) and a derived transit estimate. `TransportOption.cost_usd` is USD; the UI says "Costs are estimates in USD."
- Static FX (`app/data/fx_rates.json`, as of 2026-11-27) covers USD, EUR, GBP, MYR, SGD, JPY, THB, AUD.

## New behavior
### 1. Country field (label only; user decision 2026-12-03)
- Label "Country", placeholder e.g. "Japan". Input uses a native `<datalist>` so the browser filters suggestions as the user types; any text is accepted.
- Country names come from the browser's `Intl.DisplayNames` (English) applied to a checked-in list of ISO 3166-1 alpha-2 codes, sorted by name. No new dependency (user decision 2026-12-03).
- Stored in the existing `region` field. No schema, API or migration change. Existing trips (e.g. "Paris, France") display unchanged.

### 1a. Currency auto-fills from the country (user decision 2026-12-03)
- When the Country input exactly matches a listed country whose currency is in the FX table, the Currency field is set to it (Singapore â†’ SGD, Malaysia â†’ MYR, Thailand â†’ THB, Japan â†’ JPY, Australia â†’ AUD, United Kingdom â†’ GBP, United States â†’ USD, euro countries â†’ EUR). The user can still edit Currency afterwards.
- Other countries leave Currency as it is (their currencies have no rate in the app; adding rates is an ask-first data change).
- The mapping lives in the frontend next to the country code list.

### 1b. Map frames the trip's country
- When an open trip has a country and no mapped places, the map frames that country instead of the world view. With one or more mapped places it keeps fitting the places, as today.
- The country's bounding box comes from a backend endpoint that asks Nominatim (the existing geocoder, 1 request/s, cached) by name. Free text such as "Paris, France" is looked up the same way; no result or a failed lookup keeps the world view, with no error shown.

### 2. Remove a source
- Each source box gets a "Remove source N" button, shown only when there are two or more boxes. Removing renumbers the remaining labels (Source 1..n) and keeps their text.
- With one box there is no remove button, so the form always has one box.

### 3a. Transport costs in the trip's currency (user decision 2026-12-03)
- The legs API converts every option's cost from USD to the trip's `home_currency` with the existing static FX. `TransportOption` replaces `cost_usd` with `cost`, adds `cost_high` (null except for ranges) and `currency`. Internal API only; the frontend is the sole consumer.
- If `home_currency` has no FX rate, costs stay in USD and the UI says so.
- UI text: "Costs are estimates in SGD." (the actual currency). Amounts use the currency's normal formatting (`Intl.NumberFormat`), e.g. S$7, Â¥1,200.
- Cost formulas, route ranking and recommendations are unchanged; only the unit changes.

### 3b. Grab fare range (user decision 2026-12-03: a range, new option, driving unchanged)
- New option `mode="grab"`, `approximate=true`, added when the leg has a drive route and the trip's country (`region`, case-insensitive exact name) is in the fare table: Singapore, Malaysia, Thailand.
- Low = base_low + km_low Ã— km + min_low Ã— minutes, at least the minimum fare; High the same with the high figures. Computed in the local currency, then converted to the trip currency (no conversion when they match). Shown rounded to whole units, e.g. "Grab â‰ˆ S$7â€“13 (estimate)".
- Fare table (checked-in data file, per country: currency, low/high per parameter, minimum, source URLs, checked 2026-12-03). Figures are from third-party guides; no official Grab rate card was found:

  | Country | Base | Per km | Per min | Minimum | 5 km / 15 min |
  |---|---|---|---|---|---|
  | Singapore (SGD) | 2.50â€“5.00 | 0.45â€“0.80 | 0.15â€“0.25 | none | S$7â€“13 |
  | Malaysia (MYR) | 1â€“8 | 0.70â€“1.30 | 0â€“0.50 | 5 | RM5â€“22 |
  | Thailand (THB) | 40â€“60 | 5â€“12 | 1â€“2 | none | à¸¿80â€“150 |

- UI note under Getting around: "Grab ranges exclude surge pricing, tolls, booking and airport fees. Fares checked 2026-12-03."
- Grab is never the recommended option in this version.

## Success criteria
- Country: label reads "Country"; the input is linked to a datalist containing e.g. "Japan" and "Singapore"; free text ("Paris, France") is submitted as `region`.
- Currency auto-fill: choosing "Singapore" sets Currency to SGD; "France" sets EUR; a country without a rate (e.g. "Vietnam") leaves Currency unchanged; editing Currency afterwards keeps the user's value.
- Map: a trip with a country and no located places calls the bounds endpoint and frames the returned box; a trip with located places fits the places. Backend (fake geocoder): bounding box for a known name, null (HTTP 200, not 404, which browsers log as a console error) for no country or no result, repeat request served from cache.
- Sources: with one source there is no remove button; after adding a second, removing source 1 leaves one box with source 2's text labeled "Source 1"; import sends only the remaining sources.
- Transport currency: a trip in SGD gets drive/transit costs equal to the USD formula Ã— 1.35 with `currency="SGD"`; a trip whose currency has no rate gets USD; walk/cycle stay 0; recommendations unchanged.
- Grab: a Singapore leg of 5 km / 15 min yields 7.00â€“12.75 SGD; a Malaysia leg below the minimum yields at least 5 MYR; a Singapore leg on a EUR trip is converted; a non-table or missing country has no `grab` option.
- All existing gates stay green: pytest, ruff, format, mypy, recorded eval, frontend test/lint/build, and the browser e2e if its transport assertions mention USD (update them).
- Must NOT change: DB schema (if caching the country box needs a new table or column, I stop and ask first), the `region` field, route ranking, cost formulas.

## Boundaries (deltas)
- Ask first: adding FX rates for currencies not in `fx_rates.json`; adding Grab countries beyond SG/MY/TH.
- Never: present the Grab range as a quote; scrape the Grab app.

## Out of scope (deferred)
- Live Grab prices (no public fare API).
- Renaming `region` to `country` in the DB/API (user chose label only).
- Grab bike / GrabShare / other ride-hail apps; per-city fares within a country.
- Detecting country per place; the trip's country is used for all legs.
- Converting the route planner's driving-time ranking or booking costs (already in their own currencies).
- Editing an existing trip's country or currency (no edit form exists today).

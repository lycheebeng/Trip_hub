---
name: Trip Hub
description: One reviewed trip plan, drawn like a transit map, with bookings and money beside it.
colors:
  navy: "#14213d"
  navy-hover: "#25385f"
  signal: "#f2c230"
  red: "#d64545"
  teal: "#2a9d8f"
  on-navy-muted: "#c3cbdb"
  on-navy-danger: "#ff9a9a"
  page: "#eef1f5"
  surface: "#ffffff"
  muted: "#4b5567"
  brand-soft: "#e5eaf3"
  border: "#d3d9e3"
  control-border: "#6b7588"
  accent: "#1f7a6f"
  warning: "#7a5200"
  warning-soft: "#fff6da"
  danger: "#b42f2f"
  danger-soft: "#fdeeee"
  day-1: "#225b46"
  day-2: "#ac612d"
  day-3: "#326a91"
  day-4: "#864975"
  day-5: "#796817"
  day-6: "#008080"
  day-7: "#735b4d"
  day-unscheduled: "#808080"
typography:
  display:
    fontFamily: "system-ui, 'Segoe UI', 'Helvetica Neue', Arial, sans-serif"
    fontSize: "clamp(2rem, 3vw, 2.75rem)"
    fontWeight: 800
    lineHeight: 1.1
    letterSpacing: "-0.03em"
  headline:
    fontFamily: "system-ui, 'Segoe UI', 'Helvetica Neue', Arial, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 800
    lineHeight: 1.3
    letterSpacing: "-0.02em"
  title:
    fontFamily: "system-ui, 'Segoe UI', 'Helvetica Neue', Arial, sans-serif"
    fontSize: "1rem"
    fontWeight: 700
    lineHeight: 1.5
  body:
    fontFamily: "system-ui, 'Segoe UI', 'Helvetica Neue', Arial, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.6
  body-sm:
    fontFamily: "system-ui, 'Segoe UI', 'Helvetica Neue', Arial, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "system-ui, 'Segoe UI', 'Helvetica Neue', Arial, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 600
  caption:
    fontFamily: "system-ui, 'Segoe UI', 'Helvetica Neue', Arial, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 600
    lineHeight: 1.5
rounded:
  sm: "0.25rem"
spacing:
  "1": "0.25rem"
  "2": "0.5rem"
  "3": "0.75rem"
  "4": "1rem"
  "5": "1.5rem"
  "6": "2rem"
components:
  button-primary:
    backgroundColor: "{colors.navy}"
    textColor: "{colors.surface}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.sm}"
    padding: "0.625rem 1rem"
    height: "2.75rem"
  button-primary-hover:
    backgroundColor: "{colors.navy-hover}"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.navy}"
    rounded: "{rounded.sm}"
    padding: "0.625rem 1rem"
    height: "2.75rem"
  button-secondary-hover:
    backgroundColor: "{colors.brand-soft}"
  button-quiet:
    textColor: "{colors.muted}"
    rounded: "{rounded.sm}"
    padding: "0.5rem"
  button-quiet-hover:
    backgroundColor: "{colors.brand-soft}"
  button-danger:
    textColor: "{colors.danger}"
    rounded: "{rounded.sm}"
  button-danger-hover:
    backgroundColor: "{colors.danger-soft}"
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.navy}"
    rounded: "{rounded.sm}"
    padding: "0.625rem 0.75rem"
    height: "2.75rem"
  tag:
    backgroundColor: "{colors.brand-soft}"
    textColor: "{colors.navy}"
    typography: "{typography.caption}"
    rounded: "{rounded.sm}"
    padding: "0.25rem 0.625rem"
  panel:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.sm}"
    padding: "1.5rem"
  sign-bar:
    backgroundColor: "{colors.navy}"
    textColor: "{colors.surface}"
    padding: "1rem 1.5rem"
  expense-total:
    backgroundColor: "{colors.signal}"
    textColor: "{colors.navy}"
    rounded: "{rounded.sm}"
    padding: "1rem"
  notice-warning:
    backgroundColor: "{colors.warning-soft}"
    textColor: "{colors.warning}"
    rounded: "{rounded.sm}"
    padding: "0.75rem 1rem"
---

# Design System: Trip Hub

## Overview

**Creative North Star: "Station Wayfinding"**

Trip Hub reads like a well-run transit station: a navy sign bar overhead with a signal-yellow edge, plain white work areas below, and the trip itself drawn as a line diagram. Each day is a line in its own colour and each place is a stop on it. The map uses the same colours, so day 2 looks the same in the list and on the map.

It is a working tool for desk planning, so it stays quiet and dense: flat panels, one small radius, one type family in heavy weights for headings and stop names, and standard controls (buttons, tabs, inputs) with no fake signage widgets. Colour carries meaning, not decoration: navy is the system, yellow is the one highlight, day colours are the lines, and red means something needs the traveller's attention.

The layout is desktop-first (planned at 1440 px). The phone layout is deferred, but every surface must stack without horizontal overflow at 390 px.

**Key Characteristics:**
- Navy sign bar with a 4px signal-yellow bottom edge.
- Day line-and-stop diagram that shares one colour source with the map.
- Flat white panels on a cool grey page, 1px borders, 4px corners.
- Heavy (800) tight-tracked headings; tabular numbers for money and metrics.
- Red is reserved for problems; deletion is muted until confirmed.

## Colors

A cool navy-and-paper base, one warm signal yellow, a fixed set of day line colours, and red and teal kept for marks.

### Primary
- **Sign Navy** (navy): the app shell, primary buttons, body text, selected tab underline, selected card border. `navy-hover` is its hover step.
- **Signal Yellow** (signal): the primary highlight. Used on the sign bar's bottom edge, the focus ring inside the navy bar, and the Expenses total block. Text on it is always navy (9.5:1).

### Secondary
- **Deep Teal Text** (accent): teal as text and the default focus ring on light surfaces.
- **Station Teal** (teal): marks only, such as the "API connected" dot. At 4.4:1 or less it fails as text.
- **Alarm Red** (red): marks only. It draws the flagged-stop dashed ring in the list and on the map, and the "API down" dot.
- **Danger Text** (danger) on **Danger Wash** (danger-soft): error alerts and the trip-delete action.

### Tertiary: day lines
- **Day 1-7** (day-1 … day-7) and **Unscheduled Grey** (day-unscheduled): one colour per day, cycling after seven, from `src/dayColors.ts` `dayColor()`. They paint the day rail, stop rings, the day heading's bar, map markers and the map legend. The palette is an owner decision; keep it as is.

### Neutral
- **Cool Page** (page): the page behind panels, table headers, the file-drop area, route-option rows.
- **Surface White** (surface): panels, cards, inputs, text on navy.
- **Slate Muted** (muted): secondary text, quiet buttons, captions.
- **Navy Wash** (brand-soft): tags, notices, hover fills, selected card and route backgrounds, the map's loading fill.
- **Hairline** (border): panel and card borders, dividers, the tab baseline.
- **Control Edge** (control-border): input and secondary-button strokes, dashed empty states.
- **Amber Ink** (warning) on **Amber Wash** (warning-soft): "review needed" notices and the "to review" count.
- **On-Navy Muted / On-Navy Danger** (on-navy-muted, on-navy-danger): text inside the sign bar.

### Named Rules
**The Marks-Not-Text Rule.** `red` and `teal` only colour marks: dots, rings, strokes. Text in those hues uses `danger` and `accent`.

**The Red Means Problem Rule.** Red marks only something that needs attention: the flagged-stop dashed ring, shared by the list and the map, and error alerts. Remove buttons are quiet and muted, never red. Only trip deletion, with its confirm step, uses danger text.

**The One Day, One Colour Rule.** Every day colour comes from `dayColor()`. No component picks its own day hue.

## Typography

**Display Font:** system-ui (with Segoe UI, Helvetica Neue, Arial, sans-serif)
**Body Font:** the same stack

**Character:** one grotesk family that relies on weight and tight tracking for hierarchy, like station signage: heavy headings, regular body text.

### Hierarchy
- **Display** (800, clamp(2rem, 3vw, 2.75rem), 1.1, -0.03em): the trip title only (h1).
- **Headline** (800, 1.25rem, 1.3, -0.02em): panel titles (h2) and the brand wordmark.
- **Title** (700, 1rem, 1.5): sub-sections and day headings (h3).
- **Body** (400, 1rem, 1.6): paragraphs; intro copy capped near 36-42rem.
- **Body small** (0.875rem): buttons (600), stop names (bold), tabs (600, 800 when active), notices.
- **Label** (600, 0.8125rem): form labels, table text, summary captions.
- **Caption** (0.75rem): legends, table headers, help text, tags (600).

### Named Rules
**The Tabular Money Rule.** Amounts, totals and route metrics use `font-variant-numeric: tabular-nums` and right-align in tables.

## Layout

The page is a two-column grid: a 17.5rem trip sidebar and a fluid workspace (max width 1536px, 2rem gap, padding 2rem 1.5rem 3rem). The workspace stacks the trip title, the summary counts and a tab list (Plan, Bookings, Expenses, AI runs), then one panel.

Plan splits 1.2fr / 1fr: the itinerary, best routes and getting-around on the left, and the map panel on the right, sticky (top 1rem) while the left column scrolls. The map is clamp(24rem, 65vh, 40rem) tall.

Spacing uses six steps (0.25, 0.5, 0.75, 1, 1.5, 2rem). Panels pad 1.5rem; gaps between panels are 1.5rem.

Breakpoints: at 1100px the sidebar narrows to 15rem, Plan becomes one column and the map stops being sticky. At 760px the sidebar stacks above the workspace. At 480px everything is one column and the map is 18rem. At 390px nothing may overflow horizontally; wide tables scroll inside `.table-scroll`.

## Elevation & Depth

Flat. There are no shadows. Depth comes from tone (white panels on the cool grey page, a navy wash for selection) and 1px hairline borders. The only heavy edges are the sign bar's 4px yellow border and the 3px active-tab underline.

### Named Rules
**The Flat Station Rule.** Surfaces never lift. Show state with a tone change or a border shift to navy, not a shadow.

## Shapes

Every container and control has the same small 4px corner (`rounded.sm`). Circles are reserved for meaning: stop rings, map markers, legend dots, the connection dot. Dashed strokes mean two things only: an empty or drop area (control-border), or a flagged stop (red).

## Components

### Buttons
Solid, compact and plain.
- **Shape:** 4px corners, minimum height 2.75rem (44px target), padding 0.625rem 1rem, 0.875rem weight 600.
- **Primary:** navy fill, white text; hover goes to navy-hover.
- **Secondary:** white fill, control-border stroke, navy text; hover gets the navy wash.
- **Quiet:** transparent, muted text; used for Remove on stops, bookings and expenses.
- **Danger:** danger text with a danger-soft hover, only for trip deletion and its confirm.
- **Focus:** 3px solid outline, 3px offset, in teal (`accent`) on light surfaces and signal yellow inside the navy bar.
- **Disabled:** 55% opacity, not-allowed cursor.

### Chips / Tags
- **Style:** navy wash, navy text, 0.75rem weight 600, 4px corners. Used for counts and currency codes.

### Cards / Containers
- **Panel:** white, 1px hairline border, 4px corners, 1.5rem padding (1rem under 600px).
- **Selectable card** (trip card, route result): selected state = navy wash fill + navy border.
- **Expense total:** signal-yellow block, navy text, total at 1.25rem weight 800, tabular.

### Inputs / Fields
- **Style:** white, 1px control-border stroke, 4px corners, 2.75rem tall, 0.9375rem text; placeholder in muted.
- **Labels:** stacked above, 0.8125rem weight 600.
- **Focus:** the global 3px teal outline.

### Navigation
- **Sign bar:** navy, 4px signal-yellow bottom border, brand mark in yellow, nav links white 0.875rem weight 700 (underline on hover), connection status in on-navy-muted with a teal or red dot.
- **Trip tabs:** ARIA tabs on a 1px hairline baseline; inactive tabs are navy 600 with a hairline underline on hover; the active tab is weight 800 with a 3px navy underline. The active tab lives in the URL hash.

### Notices
- **Info:** navy wash with navy text. **Warning:** amber wash with amber ink. **Alert:** danger wash with danger text. Padding 0.75rem 1rem, 4px corners.

### Day Line Diagram (signature)
Each day is a section with a heading whose 1.25rem x 0.375rem bar is in the day colour (`--line`). Below it, an ordered list on a 0.25rem vertical rail in the same colour runs from the first stop to the last. Each stop is a 1rem white circle with a 3px ring in the day colour. Legs are plain rail segments with no mode or time labels yet (a follow-up issue tracks those).
- **Flagged stop** (not found, needs review, or a day conflict): the ring grows to 1.25rem, turns dashed and red, and a warning notice sits beside it. The shape changes, not only the colour.
- **Map:** markers are circles filled with the day colour (85% opacity) and a 2px white ring at radius 8; flagged markers use radius 11 with a 4px red ring dashed `4 3`. A legend of day dots sits under the map.

## Do's and Don'ts

### Do:
- **Do** take every day colour from `dayColor()` in `src/dayColors.ts`, for the list, the map and the legend.
- **Do** mark problems with the dashed red ring (list and map) plus a warning notice in amber.
- **Do** use `danger` (#b42f2f) and `accent` (#1f7a6f) for text, and `red` / `teal` only for marks.
- **Do** keep remove actions quiet (muted text, transparent fill).
- **Do** keep a 44px minimum height on buttons and inputs and the 3px focus outline.
- **Do** keep every layout free of horizontal overflow at 390px.

### Don't:
- **Don't** colour remove buttons red; red is for problems and the trip-delete confirm only.
- **Don't** add shadows or lift surfaces on hover.
- **Don't** add eyebrow or kicker labels above headings.
- **Don't** add side-stripe accent borders to cards, notices or list items.
- **Don't** put mode or time labels on legs until the follow-up issue defines them.
- **Don't** build fake signage widgets; use standard buttons, tabs and inputs.

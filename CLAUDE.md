# dataoffer27

A React prototype that recreates three linked Housemark sites in one app. Each area keeps the
look of its live site (Rachel, 17 Dec 2026: "keep three looks").

| Area | Live source | Route here | State |
|---|---|---|---|
| Portal | https://data.housemark.co.uk/DataEntry | `/portal` | All six pages |
| Nexus | https://nexus.housemark.co.uk/ | `/nexus` | Menus, profile, data entry landing, ESG form and validation |
| Reporting | https://reporting.housemark.co.uk/report/1 | `/reporting/quarterly`, `/reporting/annual` | Summary, VFM quadrant, bespoke dashboard, full report, analyse, datasets, both filter panels. **Carries proposed design changes** (see below) |

**Replies to Rachel are short and actionable.** Lead with the outcome or the decision needed.

## What this is

- **Prototype only.** No auth, no real API, no production concerns. All data comes from `src/fixtures/`.
- **Match the live platform's design exactly.** Do not restyle, and do not borrow tokens from
  `next-gen` or `hm-ds`.
- **Do not port the Angular code.** The live sites are the reference for behaviour and appearance;
  the React is written fresh.
- Fixtures are made up. No real organisation names, people, figures or personal data. Wording that
  is part of the product (question text, menu labels, help text) is copied as it is.
- The live sites are production systems. Look, never save, submit or change anything there.

## How the exact match works

Each area renders with **its live site's own stylesheet**, copied unchanged into `public/live/`,
and its React markup uses the **same elements, ids and classes** as the live page. Do not write
new CSS for an area and do not edit the files in `public/live/`; if something looks wrong, the
markup differs from the live page.

The three sites use conflicting frameworks (Bootstrap 3, Bootstrap 4 alpha 5, Bootstrap 4), so
`useAreaStyles` loads an area's sheets when its shell mounts and removes them when it unmounts.
Global CSS in `src/styles/` is kept to almost nothing for the same reason.

## Proposed design changes

Design work starts from the exact match and changes it on purpose. Each change has its own PU card.

- New styles for an area go in `src/areas/<area>/proposed.css`, every class prefixed `dx-`, using the
  live site's own colours. The files in `public/live/` are still never edited.
- `docs/inventory.md` keeps the live site's description and lists each proposed change separately,
  so it is always clear what is live and what is new.
- Reporting (PU-555): a vertical nav with one flat list of pages replaces the top bar and sidebar;
  Quarterly / Annual is a filter under each page title, beside date range and peer group; a
  sticky section list on the full report; an Indicators view inside Datasets
  (`datasets?view=indicators`).
- **Exception to "do not borrow from next-gen":** Reporting's nav and its page header (breadcrumb,
  title, description) are drawn in the Housemark Hub's style (Rachel, 17 December 2026: "use the new style for the nav only, everything
  else can stay as is for now"). Its values are written out in `proposed.css`; nothing is imported
  from `next-gen`. It adds `lucide-react` and `@fontsource/dm-sans`. Rachel added the page
  header the same day. Do not extend the Hub style further without her asking.
- Reporting's page content is restyled to the Hub's look, CSS only (Rachel, 17 December 2026: "a
  more generalised UI upgrade, using only css changes for the main pages", then "ensure the other
  parts of the page match the styling in next gen"). It is one block at the end of `proposed.css`,
  headed "Page restyle", and changes no markup: delete the block and the pages go back to the live
  look. Each rule names the next-gen component it follows (`.hm-button`, chip `.hm-dropdown`,
  `.hm-segmented`, `.hm-tab`, `.hm-card`, `.hm-kpitile`, `.hm-pill`, `.hm-table`, `.hm-control`)
  and writes its values out. The filter chips use the nav's unselected colour, #eef7ff, at her
  request. Keep further restyling CSS-only unless she asks otherwise.
- Reporting's summary shows every indicator for the period in the Hub's Monthly Pulse design, with
  a Table view (default) and a Chart view (`?view=chart`), and Group by Theme, Quartile or None
  (`?group=`) (Rachel, 18 December 2026). It replaces the live eight tiles and is new markup in
  `pages.tsx`; styles are in `proposed.css`, values written out from next-gen.
- Reporting's quarterly periods are named Q1 to Q4, each year to date; last year's Q4 is its annual
  figure. Each Bespoke tile has a chart-type button (Trend, Column, Box plot, Gauge, Info tile;
  `chartTypes.ts`) and the page opens with a mix (Rachel, 18 December 2026).
- Reporting's Analyse page lets the user choose an indicator and a chart type, or two indicators
  for a scatterplot (`?pi=`, `?with=`, `?chart=`) (Rachel, 18 December 2026).
- Every area: the logo links back to `/portal` (Rachel, 17 December 2026).

## The 2027 indicator catalogue

`src/fixtures/kpis.ts` holds the 116 indicators, their 8 themes and which of monthly, quarterly
(year to date) and annual each is collected at. It is generated from the sheet "KPIs 2027 by
frequency" in Rachel's workbook *Data Offer 2027 - KPIs and data entry components* (17 December
2026). Names are kept exactly as written there. Units, value ranges and "lower is better" in that
file are guesses for drawing made-up values, not definitions. Reporting's quarterly content and
its annual report are built from this catalogue. Monthly indicators belong to Pulse: Reporting
shows them only as a column on the Indicators view in Datasets (Rachel, 17 December 2026).

Reporting's charts use Highcharts through `highcharts-react-official` (Rachel, 17 December 2026;
`src/areas/reporting/charts.tsx`). The chart types are chosen to suit each comparison and differ
from the live site's on purpose; `docs/inventory.md` lists them. Highcharts needs a commercial
licence for commercial use: confirm Housemark's licence covers this prototype before it is shared
outside the team.

`docs/inventory.md` lists every live route and screen, and what has not been seen yet.

## Stack

Vite, React 19, TypeScript 6, React Router, oxlint. Node 24. Font Awesome 4.7 and Roboto 400 are
bundled, as on the live sites.

## Layout

- `src/app/` — router, area list, neutral not-found shell, `useAreaStyles`
- `src/areas/portal/`, `src/areas/nexus/`, `src/areas/reporting/` — one folder per area: its shell
  and screens
- `src/pages/` — not-found (`/` redirects to `/portal`)
- `src/fixtures/` — typed stand-in data
- `public/live/` — stylesheets and logos copied from the live sites
- `docs/` — the inventory of the live platform

## Commands

- `npm run dev` — dev server (port 5273 through `.claude/launch.json`)
- `npm run build` — typecheck and build
- `npm run lint` — oxlint

## Repo and deploy

- GitHub: `git@github.com:hm-rachelwallis/dataoffer27.git` (remote `origin`)
- Vercel: https://vercel.com/housemark/dataoffer27. `vercel.json` rewrites every path to
  `index.html` so client-side routes load directly.

## Working rules

- Changes need a PU card (Jira project `PU`, `housemark.atlassian.net`) under feature PU-553.
  Branch as `<type>/PU-nnn-slug`.
- Commit or push only when Rachel asks.
- `npm run build` and `npm run lint` pass before any commit.

# Inventory of the live platform

First pass, 17 December 2026. Walked read-only as a Housemark staff user, with the organisation
set to Housemark. Nothing was saved, submitted or changed. Gaps are listed at the end.

## Summary

The portal is three separate sites with **three different designs and three front-end stacks**.
They share a brand (dark purple `#291a5f`, blue `#0664ff`, Roboto) but not layout, components or
CSS framework.

| Site | Stack | Layout | Screens |
|---|---|---|---|
| Portal, `data.housemark.co.uk` | Server-rendered pages, Bootstrap 4 alpha 5, jQuery, Font Awesome 4.6 | White header, blue tab bar, left menu, content card, purple footer | 6 static pages |
| Nexus, `nexus.housemark.co.uk` | Angular, Bootstrap 3, Font Awesome 4.7 | Purple header with organisation and year pickers, blue breadcrumb bar, grey page, white panels | About 45 routes, mostly forms |
| Reporting, `reporting.housemark.co.uk` | Angular, Bootstrap 4, Highcharts (Chart.js and D3 also in the bundle) | Narrow purple sidebar, white top nav with dropdown menus, chart tiles | 7 routes, chart-heavy |

## How the sites link

- The portal is the front door. Its **Data entry** page has an *Enter data* button that goes to Nexus.
  Its other pages link out to Reporting (*Compare*), Pulse, Sector analysis and an ESG upload.
- Nexus and Reporting do not link to each other directly.
- All three sign in through `login.housemark.co.uk` and all three load the Userpilot Resource Centre tab.

## Portal (`data.housemark.co.uk`)

Left menu, one page each. Every page is a heading, a short block of text and one or two buttons.

| Page | Path | Heading | Buttons |
|---|---|---|---|
| Annual costs and performance reporting | `/` | Discover the drivers behind your costs, performance and satisfaction | Compare |
| Pulse | `/Pulse` | Access Pulse results online | Pulse |
| Data entry | `/DataEntry` | Use our Nexus data entry system for: | Enter data |
| Sector analysis | `/SectorAnalysis` | Access our latest sector analysis | Sector analysis |
| SfH Sustainability Reporting Standard (SRS) | `/SfH` | Upload ESG Return | Upload |
| Learning | `/Learning` | Learning | Data library, Upcoming events |

Shell: logo and "Data" wordmark, "Hello {name}, {organisation}", logout icon button; blue tab bar
(Data, Knowledge Base); card header with email and helpline tags; footer with logo, copyright,
three links and two social icons.

## Nexus (`nexus.housemark.co.uk`)

All routes sit under `/organisation/:organisationId/year/:year`.

### Shell

- Purple header: logo, phone, email, user name, red *Logout* label.
- Organisation band: organisation name (h1), year (h3), organisation select, year select.
  Hidden on the Admin screens.
- Blue bar: *Back* button, "You are here:" breadcrumb.
- Grey page (`#d0d0cf`) with white or off-white bordered panels.

### Screens seen

| Screen | Route | What it shows |
|---|---|---|
| Main menu | `` | Three large icon buttons: Configure profile, Enter data, Admin |
| Configure profile | `/profile` | Help text, *Set contact email*, one progress card (Unit stock entry) |
| Data entry landing | `/data-entry` | Two accordions, Monthly and Annual, each holding progress cards |
| Data entry form (ESG seen) | `/data-entry/ESG` | Action bar (Save, Close data entry, Submit for validation), one accordion per section, rows of label + read-only previous-year field + editable field with a "no data" toggle, *Back to top* |
| Validation queries (ESG seen) | `/data-entry/ESG/validation` | Action buttons (notify client, approve responses, update contact emails, two downloads), query list or empty-state alert, new query form (section select, message, green *Add*) |
| Admin menu | `/admin` | Three large icon buttons: Open/close performance data quarters, Open/close sector scorecard, Assign validators |

### Progress card

Title, optional percentage bar, Status, Last updated, Updated by, then a stack of full-width
buttons. Cards on the data entry landing:

- Monthly: Monthly Pulse (button carries a "beta" ribbon).
- Annual: Tenant Satisfaction Measures, Extra Insight, Headline Financials, Employee Costs,
  Non-Pay Costs, Costs, ESG. Buttons vary by card: Enter data, Validation queries, Old model,
  Old model validation, outputs reports.

### Routes in the app but not yet walked

Read from the app's route table. Each data collection has a form route and a `/validation` route.

- Forms: `headline`, `employee-apportionment-legacy`, `employee-apportionment-v3`,
  `non-pay-cost-legacy`, `non-pay-cost-v3`, `extra-insight`, `tenant-satisfaction-measures`,
  `rsar`, `regulation-survey`, `social-housing-charter`, `key-performance-indicators`,
  `development`, `quarters/:pageId` (Monthly Pulse).
- Validation only: `costs/validation`, `costs-v3/validation`.
- Profile: `update-stock-numbers`, `update-legacy-stock-numbers`, `contact-details`,
  `reporting-preferences`.
- Admin: `validators`, `validators/byname`, `validators/byorg`, `message`, and the two
  open/close screens.
- System: `error`, `unauthorised`.

## Reporting (`reporting.housemark.co.uk`)

### Shell

- Purple sidebar, 90px: logo, Date range, Peer selection, Logout (red). Date range and Peer
  selection open side panels (peer selection has a dynamic group with sliders and checkboxes, and
  a bespoke group).
- Top nav: Dashboard and Reports open a dark navy drop-down panel; Analyse and Datasets are links.
  Organisation picker with a peer-count badge, account icon.
- Page header: title, action buttons (Reorder, Download), a menu icon, then three filter links:
  date range, peer group, peers in group.

### Screens

Walked on 17 December 2026 as an organisation that has data. Only the structure, wording and chart
styling were taken; no figures or organisation names.

| Screen | Route | What it shows |
|---|---|---|
| Annual summary dashboard | `/annual-summary-dashboard` (default) | Two columns of four metric tiles. Each has a quartile flag (1 green, 2 yellow, 4 red, grey for no data), an icon, a value and "Up from" or "Down from" the previous year. Hovering the flag explains the quartile |
| VFM quadrant | `/vfm-dashboard` | A cost against performance quadrant with a numbered point per section, then seven collapsible sections of two small charts each |
| Bespoke dashboard | `/bespoke-dashboard` | Two columns of three small chart tiles, with *Layout* and *Download*. The tiles were still empty when seen |
| Full annual report | `/report/1` | Eight collapsible sections holding 38 full-width chart tiles, each with *Add chart*. About 18,000px tall |
| Analyse | `/analyse` | Intro line and one chart: every peer as a square on a value axis, the organisation as a diamond, Q1, median and Q3 lines |
| Datasets | `/data-sets` | Search box and a sortable table of 38 datasets (checkbox, Dataset name, Section name). 14 rows are greyed out with a help icon |
| Unauthorised | `/unauthorized` | Not walked |

### Chart types

All charts are Highcharts. Three are used on the dashboards and report:

- **Trend** (small tiles, 568 by 268): the organisation's value for three years as dark blue
  columns (`#254E70`), with the peer quartiles as thin grey bars and the median as a black bar.
- **Peer comparison** (report, 1168 by 400): one blue column per peer (`#0089CF`), the organisation
  in yellow (`#FECA0A`), a black median line and grey quartile lines, peer names at 45 degrees.
- **Landlord against peer group** (report): stacked columns for each of three years, with value
  labels and a legend (`#B9EDF4`, `#24A8FF`, `#2969FE`).

### Side panels and menus

- **Date range**: a table of four date sections, each with a data period select; *Reset*,
  *Enter data* (leaves for data entry), *Apply date range*.
- **Peer selection**: current peer group and count, *Load group*, *Save group*, and two tabs.
  *Filter peers* has a stock range slider and checkbox lists for Location, Organisation type and
  DLO. *Add / remove peers* has included and excluded peer tables.
- **My account**: tabs for saved peer groups, saved dashboard layouts, saved report layouts, admin.
- The menu icon beside *Download* offers *Load dashboard* and *Save dashboard*.

## Design values measured

| | Portal | Nexus | Reporting |
|---|---|---|---|
| Font | Roboto | Roboto | Roboto |
| Base size | 16px | 14px, line height 20px | 16px, line height 24px |
| Page background | `#ebebed` | `#d0d0cf` | white, with `#f5f5f5` bands |
| Dark purple | `#291a5f` | same family | same family |
| Blue | `#0664ff` | same family | `#0664ff`, lighter `#3984ff` for intro text |
| Body text | `#373a3c` | `#333333`, headings `#2f2f30` | `#212529` |
| Headings | h2 27px, weight 500 | h1 36px, h2 30px, weight 500, capitalised | h1 40px, weight 500 |

These are spot measurements. The full values are in each site's own stylesheet, copied into
`public/live/`.

## Decisions

- **Three looks, one app** (Rachel, 17 December 2026). Each area keeps its live design. The
  prototype loads each live site's own stylesheet for its area.

## Built so far

- Portal: all six pages.
- Nexus: main menu, configure profile, data entry landing, ESG form, ESG validation queries,
  admin menu (from a screenshot only).
- Reporting: shell with the organisation picker and the account panel header (its two menus and
  sidebar are replaced, see Proposed changes); the Date range and Peer selection panels; Annual summary, VFM quadrant, Bespoke dashboard, Full annual
  report, Analyse and Datasets.

Known differences from live in what is built: Save, Close data entry, Submit for validation, the
validation action buttons and *Add* do nothing; the EPC "should add up to 100%" message uses the
live wording but its live styling was not captured; buttons leading to screens not yet built do
nothing.

Known differences in Reporting:

- **Charts use Highcharts, as live does, but with different chart types and styling** (see
  "Proposed changes"). Export is not set up. Highcharts needs a commercial licence for commercial
  use.
- Download, Reorder, Layout, Add chart, Load and Save, the tile edit icons, column sorting, and
  Apply in both panels do nothing. The organisation picker changes the name shown and nothing else.
- The stock slider is a fixed drawing; the live one is a third-party control whose styles are not in
  the copied stylesheet.
- *Add / remove peers* shows its heading and buttons only. The account panel shows its header and
  tabs only.
- The legend names on the two-part stacked charts are stand-ins. Only the Major repairs legend was
  read from the live page.
- The bespoke dashboard tiles show trend charts; the live tiles were empty when seen.
- The report menu's items are assumed to read *Load report* and *Save report*.

## Proposed changes (not on the live site)

### Reporting: reporting frequency and simpler navigation (PU-555)

Decisions (Rachel, 17 December 2026): the frequency switch sits in the top nav; peer groups are
shared across frequencies; **monthly is not reported here**. Monthly indicators are the Pulse
collection, and appear only as an information column on the Indicators view in Datasets. Content comes from the 2027 indicator catalogue she supplied the same
day (`src/fixtures/kpis.ts`).

| Live | Prototype |
|---|---|
| Annual data only | **Quarterly / Annual filter** under each page title, first in the row with date range and peer group. Reporting opens on Quarterly (Rachel, 17 December 2026). It keeps the page. The frequency is in the URL (`/reporting/quarterly/...`, `/reporting/annual/...`). On VFM quadrant, Quarterly is greyed out |
| Top bar with Dashboard and Reports menus that open full-width panels, plus a left sidebar holding Date range, Peer selection and Logout | **One vertical nav in the style of the Housemark Hub** (Rachel, 17 December 2026): logo and collapse button, one flat list of the live site's six pages (Summary, VFM quadrant, Bespoke, Report, Analyse, Datasets), then one account block (the person and organisation; clicking it opens My account, and a swap button beside it changes organisation) and Sign out. It collapses to a 56px icon rail and remembers that. The current page is marked. VFM quadrant always opens Annual |
| Date range and Peer selection in the sidebar, and again as three links under each title | One place: the links under the title, showing the values in use |
| Organisation picker and My account open from the top bar | Same panels and styles, opened from the nav, over the page column |
| Page title in Roboto on white, with the filter links under it; only Analyse and Datasets have a line of description | **Page header in the style of the Housemark Hub** (Rachel, 17 December 2026): breadcrumb (Home goes to the portal), title and one line of description on a pale blue band, with the page's buttons at the right. Filters and views sit in a white row beneath. The descriptions for Summary, VFM quadrant, Bespoke and Report are ours; the Datasets line is Rachel's |
| Datasets is a download list only; nothing lists what is measured | Datasets has two views: *Download datasets* (as live) and *Indicators*: all 116 indicators by theme, which frequencies each is collected at, the latest value, New and Widened scope markers, and whether it applies to England only. Not a page of its own (Rachel, 17 December 2026) |
| Report sections follow the cost headings (Overheads, Housing management and so on) | One section per catalogue theme, one peer chart per indicator. Only the first section starts open. Annual adds a *Costs* section holding the live report's cost charts |
| Full report has no way to move between its sections | Sticky section list that scrolls to a section and marks the one in view |
| Logo links to the Reporting home page | Logo goes back to the portal |
| Report section list would show each long theme name in full | Themes grouped under a small *TSM* or *Extra Insight* label, so the list wraps between groups. *Expand all / Collapse all* at the end of the list. Clicking anywhere on a section heading opens or closes it |
| Highcharts with its default styling. Small tiles: columns with three floating bars for the quartiles | **Highcharts 13, restyled.** Small tiles: the organisation as a line over time, on a shaded band for the middle half of peers, with a dashed peer median |
| Bespoke: the chart type is chosen with the indicator in the "Select PI and chart type" dialog (Box Plot, Column, Annual Trend, Complex Gauge, Info Tile) | **A chart-type button on each Bespoke tile** opens a menu of Trend, Column, Box plot, Gauge and Info tile. The page opens with a mix of types; a choice is kept in the browser (`localStorage`, `dx-reporting-bespoke-types`). The dialog itself, and choosing the indicator, are not built |
| Analyse: one fixed chart; the edit icon opens a dialog to change indicator, data section and chart type | **Analyse works in the page.** An Indicator select (every indicator for the period, by theme) and a Chart type switch: Peer comparison (ranked dots), Distribution (box plot with a dot per peer), Over time (trend against the peer median and middle half) and Scatterplot. Scatterplot adds a second "Compare with" select and plots one indicator against the other, one dot per peer, with each median as a dashed line. A panel beside the chart gives the value, quartile, range strip, peer median, position and change for each chosen indicator. The choice is in the URL (`?pi=`, `?with=`, `?chart=`) |
| Quarterly periods named by their months ("Apr-Sep 2026") | **Named as quarters** on chart axes, the date filter and the date range panel: Q3 25/26, Q4 25/26, Q1 26/27, Q2 26/27. Each is year to date, so last year's Q4 is its annual figure (the panel says "Q4 2025/26 (annual)") |
| Report: 42 columns from zero with rotated peer names, the organisation in yellow | Report: every peer as a dot in rank order, the organisation picked out and labelled, a band for the middle half of peers and the median marked. The axis starts near the data, so indicators between 96% and 100% no longer look identical. Peer names are in the tooltip |
| Report, split measures: stacked columns, landlord beside peer group | Same type, restyled, with each column labelled Landlord or Peer group |
| Analyse: overlapping squares along one axis with three vertical lines | Analyse: a box plot of the peer group above a row of dots, one per peer, with the organisation marked |
| Every chart's value axis is titled "Values" | The axis names the unit (Per cent, Days, Per 1,000 and so on) on charts built from the catalogue |
| Roboto throughout; square white tiles with a grey hairline on a grey page | **Page restyle, CSS only, to the Housemark Hub's look** (the "Page restyle" block in `proposed.css`; no markup changes; values written out from next-gen). DM Sans; the Hub's pale blue page (#eef7ff); tiles and chart tiles are the Hub's cards: white, 1px #b7b9be, 8px corners |
| Summary: eight tiles in two columns, each with an icon, a value, a quartile corner and a triangle with "Up from £398" | **Every indicator for the period (70 quarterly; 102 annual, including three cost tiles kept from the live summary), in the Housemark Hub's Monthly Pulse design, with a switch between two views.** Table (the default; `?view=chart` for the other): indicator, trend sparkline, previous, latest, quartile pill, Q3, median, Q1. Chart: a card per indicator with theme and frequency chips, the value, the quartile pill, a strip showing where the organisation sits in the peer group's range, and the change since the prior period (green for an improvement). **Group by** Theme (default), Quartile (weakest first) or None (`?group=`); groups collapse, and a theme's heading counts its indicators in each quartile. A search box filters by name. New markup in `pages.tsx`, not CSS only. The 16 "supporting" catalogue rows are left out, as in the full report. Trend points and previous values are made up |
| Date range, peer group and peers are plain blue text links | The Hub's chip filter: 40px high, 16px corners, 2px #669df1 border, 12px semibold text, filled with the nav's unselected colour (#eef7ff) |
| Quarterly / Annual (new in this prototype) | The Hub's segmented control: a grey pill track with the current choice in blue |
| Buttons: 3px corners; Reorder and Layout in dark teal | The Hub's buttons: 40px high, 2px corners, 2px border, DM Sans 14px medium, focus ring. Download is primary (filled blue); Reorder, Layout and Add chart are secondary (blue outline on white) |
| Tables: bordered grid, bold rows | The Hub's table: a black header row with white 11px uppercase labels, one line under each row, no column lines, grey row hover, in a white card. The Hub's 60px row height is left out because the Indicators view has 116 rows |
| Search: square input | The Hub's control: 40px high, 8px corners, 1px #5a5878 border |
| Datasets views: blue links with a 3px underline | The Hub's tabs: ink text, 2px blue underline on the current one, a small raised count |
| Tables sit in a fixed 700px box with its own scrollbar | The Indicators table scrolls with the page under a header row that stays in view; values are right-aligned |

What the catalogue holds: 17 indicators monthly, 86 quarterly (year to date), 115 annual. One is
monthly only ('True' current tenant arrears). 16 rows describe a return rather than measure
performance (survey approach, response counts, target timescales); they are listed on the
Indicators view as *Supporting data* and are not charted.

Assumptions to confirm:

- **Costs.** The catalogue has no cost measures. The annual summary and VFM quadrant still show
  the live cost measures, and the annual report keeps the cost charts under a *Costs* heading of
  our own.
- **Summary tiles.** The eight headline indicators for quarterly are our pick.
- **Units and direction.** Whether an indicator is a percentage, a rate or days, and whether lower
  is better, is inferred from its name.
- **Quarterly periods** are year to date (Apr-Jun, Apr-Sep, Apr-Dec, Apr-Mar), as in the data
  entry sheet.
- **England only** is taken from the data entry sheet's nation columns for the quarterly
  collection, and applied to annual as well.

Differences between the workbook's two sheets, not resolved here:

- "self serve channels" on the KPI sheet, "digital channels" on the data entry sheet.
- "safety inspections" (widened scope) on the KPI sheet, "gas servicing" on the data entry sheet.
- "Number of calls answered per property" on the KPI sheet; the monthly output is "per 1,000
  properties".
- Overall staff turnover is annual only on the KPI sheet but sits in the quarterly collection on
  the data entry sheet; voluntary turnover is the other way round.
- "Siginificant" is misspelt in one Awaab's Law indicator.

Route names differ from live: `summary`, `vfm`, `bespoke`, `report`, `analyse`,
`datasets` under each frequency.

Not changed: the filter panels still cover the whole page. The data entry sheet (inputs and
calculated outputs) has not been used; it belongs to the Nexus and Pulse data entry screens.

The nav and the page header are the **only** parts of Reporting that do not use the live look.
They use the Hub's sizes and colours written out as plain values in `proposed.css`, DM Sans, and lucide
icons (the Hub's icon set). Nothing is imported from `next-gen`. Everything below the header is unchanged.

### Logo goes back to the portal, in every area

Rachel, 17 December 2026. Live: the Portal logo links to housemark.co.uk, the Nexus logo is not a
link, and the Reporting logo links to Reporting's home page. In the prototype all three link to
`/portal`.

## Gaps

- **Reporting editing flows.** Editing a tile, adding a chart, reordering, layouts, saving and
  loading were not opened.
- **Nexus forms.** Only ESG was opened. The cost forms (employee apportionment, non-pay) are
  likely the most complex and have not been seen.
- **Nexus admin screens.** Not opened, because they hold live open/close controls.
- **Interaction states.** Validation errors, the restore warning, saving and submitting were not
  triggered.
- **Responsive behaviour.** Portal and Nexus were seen at about 1030px, Reporting at about 1510px.
- Reporting's Analyse page showed a red "There was a problem loading this page" toast while still
  drawing its chart; not investigated.

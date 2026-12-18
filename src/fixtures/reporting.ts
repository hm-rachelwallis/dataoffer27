// Stand-in data for the Reporting area. Annual measure names, section names, dataset names and
// filter options are product wording, copied from the live site. Every organisation and figure is
// made up. Quarterly content and the Annual report are built from the 2027 indicator catalogue in
// `kpis.ts`. Monthly indicators are collected through Pulse and are not reported here (Rachel,
// 17 December 2026).
import { kpis, kpiThemes, type Frequency, type Kpi } from './kpis'

/** Deterministic pseudo-random numbers, so the charts look the same on every load. */
function seeded(seed: number) {
  let state = seed
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296
    return state / 4294967296
  }
}

export const reportingOrganisation = 'Northfield Homes'
/** The signed-in person, made up. */
export const reportingUser = { name: 'Alex Morgan', initials: 'AM', role: 'Performance analyst' }
export const organisationCount = 48
export const peersInGroup = 42

export const reportingOrganisations = [
  'Northfield Homes',
  'Harbourside Housing',
  'Elmbrook Housing Association',
  'Calder Vale Living',
  'Ashgrove Community Homes',
  'Brightwater Housing Group',
  'Fernleigh Homes',
  'Kestrel Park Housing',
  'Larchwood Living',
  'Meadowgate Housing Trust',
]

const places = ['Ashby', 'Brook', 'Calder', 'Dene', 'Elm', 'Fern', 'Glen', 'Holm', 'Iver', 'Kes', 'Larch', 'Mead', 'North', 'Oak']
const kinds = ['vale Homes', 'side Housing', 'field Living']

/** 42 made-up peer names, with the viewing organisation among them. */
export const peerNames: string[] = places
  .flatMap((place) => kinds.map((kind) => `${place}${kind}`))
  .map((name) => (name === 'Northfield Living' ? 'Northfield Homes' : name))

/** The frequencies Reporting shows. Monthly belongs to Pulse. */
export type Period = Exclude<Frequency, 'monthly'>

const years = ['2023/2024', '2024/2025', '2025/2026']
/** Quarterly figures are year to date, so each period starts in April. */
// Quarters, each year to date (Rachel, 18 December 2026). Q4 is the full year, so last year's Q4 is its annual figure.
const ytd = ['Q3 25/26', 'Q4 25/26', 'Q1 26/27', 'Q2 26/27']

// ---- Annual summary dashboard ------------------------------------------------------------

export type SummaryTile = {
  title: string
  icon: string
  /** Quartile position, or null when the organisation has no data for the measure. */
  rank: 1 | 2 | 3 | 4 | null
  value?: string
  descriptor?: string
  direction?: 'up' | 'down'
  previous?: string
  /** The peer group's median, formatted. Only on tiles built from the catalogue. */
  peerMedian?: string
  /** The theme the indicator belongs to. */
  theme?: string
  /** How far the value moved since the previous period, formatted without a sign. */
  change?: string
  /**
   * Where the organisation sits in the peer group's range, lowest value on the left. `bands` are
   * the widths (per cent) of the four quarters of the group and `quartiles` says which performance
   * quartile each one is, so the best quarter is on the right when higher is better.
   */
  strip?: { bands: number[]; quartiles: (1 | 2 | 3 | 4)[]; median: number; marker: number; ticks: [string, string][] }
  /** The organisation's last few periods, ending on the latest value. */
  spark?: number[]
  quartiles?: [string, string, string, string]
}

const annualSummary: [SummaryTile[], SummaryTile[]] = [
  [
    { title: 'Housing management CPU', icon: 'hm-icon-pi-1', rank: 1, value: '£412', descriptor: 'per property', direction: 'up', previous: '£398', quartiles: ['<= £455', '<= £520', '<= £610', '> £610'] },
    { title: 'Overhead CPU', icon: 'hm-icon-pi-17', rank: 2, value: '£548', descriptor: 'per property', direction: 'up', previous: '£512', quartiles: ['<= £480', '<= £590', '<= £720', '> £720'] },
    { title: 'Rent collected (excluding arrears b/f) % - LCRA', icon: 'hm-icon-pi-8', rank: 4, value: '97.1', descriptor: '%', direction: 'up', previous: '96.8%', quartiles: ['>= 100.2', '>= 99.4', '>= 98.3', '< 98.3'] },
    { title: 'Overall satisfaction - LCRA (TP01)', icon: 'hm-icon-pi-22', rank: 2, value: '74.5', descriptor: '%', direction: 'up', previous: '72.9%', quartiles: ['>= 78.0', '>= 71.5', '>= 64.2', '< 64.2'] },
  ],
  [
    { title: 'Routine maintenance CPU (HM)', icon: 'hm-icon-pi-6', rank: 2, value: '£1,120', descriptor: 'per property', direction: 'up', previous: '£1,064', quartiles: ['<= £980', '<= £1,190', '<= £1,420', '> £1,420'] },
    { title: 'New supply delivered % - social housing units', icon: 'hm-icon-pi-3', rank: null },
    { title: 'Average days taken to complete repairs', icon: 'hm-icon-pi-12', rank: 4, value: '24.6', descriptor: 'days', direction: 'down', previous: '27.3', quartiles: ['<= 9.5', '<= 13.8', '<= 19.9', '> 19.9'] },
    { title: 'Staff turnover', icon: 'hm-icon-pi-2', rank: 1, value: '8.4', descriptor: '%', direction: 'down', previous: '10.1%', quartiles: ['<= 9.6', '<= 13.1', '<= 17.4', '> 17.4'] },
  ],
]

// ---- VFM quadrant ------------------------------------------------------------------------

export type TrendData = {
  title: string
  categories: string[]
  values: number[]
  q1: number[]
  median: number[]
  q3: number[]
  /** What the value axis measures. The live charts always say "Values". */
  unit?: string
}

function trend(title: string, seed: number, base: number, categories = years, limit?: [number, number]): TrendData {
  const random = seeded(seed)
  // With a limit, values stay inside the indicator's range (a percentage must not pass 100).
  const clamp = (value: number) => (limit ? Math.min(limit[1], Math.max(limit[0], value)) : value)
  const drift = limit ? 0.01 : 0.06
  const points = (centre: number) => categories.map((_, index) => +clamp(centre * (1 + index * drift) * (0.92 + random() * 0.16)).toPrecision(3))
  const spread = limit ? (limit[1] - limit[0]) / 4 : 0
  return limit
    ? { title, categories, values: points(base + spread * 0.4), q1: points(base - spread), median: points(base), q3: points(base + spread) }
    : { title, categories, values: points(base * 0.9), q1: points(base * 0.75), median: points(base), q3: points(base * 1.35) }
}

const vfmSections: { name: string; point: { left: number; top: number } | null; charts: [TrendData, TrendData] }[] = [
  { name: 'Overheads', point: { left: 62, top: 74 }, charts: [trend('Overhead CPU', 11, 560), trend('Average days lost to sickness per employee', 12, 10.5)] },
  { name: 'Housing management', point: { left: 4, top: 82 }, charts: [trend('Housing management CPU', 21, 470), trend('Current tenant arrears % - LCRA', 22, 3.4)] },
  { name: 'Responsive repairs', point: { left: 38, top: 22 }, charts: [trend('Responsive repairs CPU', 31, 820), trend('Satisfaction with the overall repairs service (transactional)', 32, 82)] },
  { name: 'Voids and lettings', point: null, charts: [trend('Void works CPU', 41, 310), trend('Void loss % - LCRA', 42, 1.6)] },
  { name: 'Building safety', point: { left: 81, top: 36 }, charts: [trend('Building safety CPU', 51, 260), trend('Gas safety checks % (BS01)', 52, 99)] },
  { name: 'Major repairs', point: { left: 55, top: 12 }, charts: [trend('Major repairs CPU (HM)', 61, 2100), trend('Percentage of homes that have an EPC rating of A-C', 62, 71)] },
  { name: 'Customer experience', point: { left: 3, top: 64 }, charts: [trend('Customer experience CPU', 71, 190), trend('Average seconds to answer inbound calls', 72, 140)] },
]

const annualBespoke: [TrendData[], TrendData[]] = [
  [vfmSections[0].charts[0], vfmSections[1].charts[0], vfmSections[2].charts[0]],
  [vfmSections[0].charts[1], vfmSections[1].charts[1], vfmSections[4].charts[1]],
]

// ---- Full annual report ------------------------------------------------------------------

export type PeerChartData = {
  kind: 'peers'
  title: string
  names: string[]
  values: number[]
  organisationIndex: number
  q1: number
  median: number
  q3: number
  /** The live site draws one chart with yellow columns; kept as seen. */
  colour?: string
  /** What the value axis measures. The live charts always say "Values". */
  unit?: string
}

export type StackedChartData = {
  kind: 'stacked'
  title: string
  series: { name: string; colour: string }[]
  categories: string[]
  /** One entry per category: [landlord stack, peer group stack]. */
  groups: [number[], number[]][]
}

export type NoDataChart = { kind: 'nodata'; title: string }
export type ReportChart = PeerChartData | StackedChartData | NoDataChart

function quantile(sorted: number[], fraction: number) {
  const position = (sorted.length - 1) * fraction
  const lower = Math.floor(position)
  return sorted[lower] + (sorted[Math.min(lower + 1, sorted.length - 1)] - sorted[lower]) * (position - lower)
}

function peers(title: string, seed: number, low: number, high: number, colour?: string): PeerChartData {
  const random = seeded(seed)
  const order = peerNames.map((name) => ({ name, sort: random() })).sort((a, b) => a.sort - b.sort)
  const values = order.map(() => low + (high - low) * random() ** 2.2).sort((a, b) => a - b)
  const names = order.map(({ name }) => name)
  const organisationIndex = Math.floor(8 + random() * 26)
  const current = names.indexOf(reportingOrganisation)
  ;[names[current], names[organisationIndex]] = [names[organisationIndex], names[current]]
  return {
    kind: 'peers', title, names, colour,
    values: values.map((value) => +value.toPrecision(4)),
    organisationIndex,
    q1: quantile(values, 0.25), median: quantile(values, 0.5), q3: quantile(values, 0.75),
  }
}

const stackColours = ['#B9EDF4', '#24A8FF', '#2969FE']

function stacked(title: string, seed: number, base: number, seriesNames: string[], categories = years): StackedChartData {
  const random = seeded(seed)
  const shares = seriesNames.length === 3 ? [0.08, 0.04, 0.88] : [0.35, 0.65]
  const stack = (scale: number) => shares.map((share) => Math.round(base * scale * share * (0.8 + random() * 0.4) * 100) / 100)
  return {
    kind: 'stacked', title, categories,
    series: seriesNames.map((name, index) => ({ name, colour: stackColours[index] })),
    groups: categories.map((_, index) => [stack(1 + index * 0.25), stack(0.95 + index * 0.05)]),
  }
}

const nodata = (title: string): NoDataChart => ({ kind: 'nodata', title })

// The split names below are stand-ins except for Major repairs, whose legend was read from the live page.
const paySplit = (label: string) => [`${label} employee CPU`, `${label} non-pay CPU`]

const annualReport: { name: string; charts: ReportChart[] }[] = [
  { name: 'Overheads', charts: [
    peers('Overhead CPU', 101, 180, 1900), nodata('Overhead CPU'), peers('Staff turnover', 102, 4, 28),
    stacked('Staff turnover', 103, 14, ['Voluntary staff turnover', 'Involuntary staff turnover']),
    peers('Average days lost to sickness per employee', 104, 5, 17), nodata('Employee Net Promoter Score'),
  ] },
  { name: 'Housing management', charts: [
    peers('Housing management CPU', 201, 240, 980), stacked('Housing management CPU', 202, 480, paySplit('Housing management')),
    stacked('Current and former tenant arrears % - LCRA', 203, 5.2, ['Current tenant arrears %', 'Former tenant arrears %']),
    peers('Average re-let time - LCRA', 204, 14, 120), nodata('Void loss % - LCRA'), nodata('Tenancy turnover - LCRA'),
  ] },
  { name: 'Routine maintenance', charts: [
    peers('Routine maintenance CPU (HM)', 301, 520, 2100), stacked('Routine maintenance CPU (HM)', 302, 1150, paySplit('Routine maintenance')),
    nodata('Average cost per responsive repair'), nodata('Average cost per void repair'), nodata('Average number of responsive repairs per property'),
    peers('Average days taken to complete repairs', 303, 6, 44), peers('Appointments kept %', 304, 82, 99.5),
    nodata('Satisfaction with the overall repairs service (transactional)'),
  ] },
  { name: 'Planned maintenance', charts: [
    peers('Planned maintenance CPU (HM)', 401, 90, 720), stacked('Planned maintenance CPU (HM)', 402, 330, paySplit('Planned maintenance')),
    peers('Gas safety checks % (BS01)', 403, 97.5, 100), peers('Fire risk assessments % (BS02)', 404, 92, 100),
    peers('Asbestos safety checks % (BS03)', 405, 88, 100), peers('Water safety checks % (BS04)', 406, 90, 100),
    peers('Lift safety checks % (BS05)', 407, 91, 100), nodata('Electrical safety checks %'),
  ] },
  { name: 'Major repairs', charts: [
    peers('Major repairs CPU (HM)', 501, 480, 4600),
    stacked('Major repairs CPU (HM)', 502, 2300, ['Major repairs operative employee CPU', 'Major repairs service provision (revenue) non-pay CPU', 'Major repairs (capital) CPU (HM)']),
    peers('Homes that do not meet the Decent Homes Standard % (RP01)', 503, 0, 38),
    peers('Percentage of homes that have an EPC rating of A-C', 504, 42, 96, '#FECA0A'),
  ] },
  { name: 'Estate services', charts: [peers('Estate services CPU', 601, 60, 540)] },
  { name: 'Development', charts: [peers('Development services CPU (HM)', 701, 20, 460), nodata('New supply delivered % - social housing units')] },
  { name: 'Customer experience', charts: [
    peers('Customer experience CPU', 801, 70, 420), nodata('Number of calls answered per property'),
    peers('Average seconds to answer inbound calls', 802, 25, 420),
  ] },
]

// ---- Analyse -----------------------------------------------------------------------------

function strip(title: string, seed: number, low: number, high: number, digits: number) {
  const random = seeded(seed)
  const round = (value: number) => +value.toFixed(digits)
  const values = peerNames.map(() => round(low + (high - low) * random() ** 2.4)).sort((a, b) => a - b)
  return { title, values, organisationValue: values[24], q1: round(quantile(values, 0.25)), median: round(quantile(values, 0.5)), q3: round(quantile(values, 0.75)) }
}

// ---- Datasets ----------------------------------------------------------------------------

type Dataset = { name: string; section: string; disabled?: boolean }

const annualDatasets: Dataset[] = [
  { name: 'A1 - Stock', section: 'Joint Costs v3' },
  { name: 'A2 - Entity wide', section: 'Joint Costs v3' },
  { name: 'B1 - Management costs', section: 'Joint Costs v3' },
  { name: 'B2 - Overhead costs', section: 'Joint Costs v3' },
  { name: 'B3 - Overheads performance', section: 'Extra Insight' },
  { name: 'B4 - Customer experience costs', section: 'Joint Costs v3' },
  { name: 'B5 - Customer experience performance', section: 'Extra Insight' },
  { name: 'B6 - Housing management costs', section: 'Joint Costs v3' },
  { name: 'B7 - Housing management performance', section: 'Extra Insight' },
  { name: 'B8 - Maintenance management costs', section: 'Joint Costs v3' },
  { name: 'C1 - Maintenance costs', section: 'Joint Costs v3' },
  { name: 'C2 - Routine maintenance costs', section: 'Joint Costs v3' },
  { name: 'C3 - Routine maintenance performance', section: 'Extra Insight' },
  { name: 'C4 - Planned maintenance costs', section: 'Joint Costs v3' },
  { name: 'D1 - Major repairs costs', section: 'Joint Costs v3' },
  { name: 'D2 - Major repairs performance', section: 'Extra Insight' },
  { name: 'E1 - Service charge costs', section: 'Joint Costs v3' },
  { name: 'F1 - Development services costs', section: 'Joint Costs v3' },
  { name: 'G1 - Community / neighbourhood services costs', section: 'Joint Costs v3' },
  { name: 'H1 - Other costs', section: 'Joint Costs v3' },
  { name: 'I1 - Non-social housing costs', section: 'Joint Costs v3' },
  { name: 'J1 - TSM perception - LCRA tenants (England)', section: 'Tenant Satisfaction Measures' },
  { name: 'J2 - TSM perception - LCHO tenants (England)', section: 'Tenant Satisfaction Measures' },
  { name: 'J3 - TSM management (England)', section: 'Tenant Satisfaction Measures' },
  { name: 'C5 - Planned maintenance performance', section: 'Extra Insight', disabled: true },
  { name: 'I2 - Non-social housing performance', section: 'Extra Insight', disabled: true },
  { name: 'K1 - VFM Metrics (England)', section: 'Headline cost benchmarking', disabled: true },
  { name: 'NI1 - Regulatory Standards Annual Return (Northern Ireland)', section: 'Regulatory Standards Annual Return', disabled: true },
  { name: 'NI2 - Annual Financial Return (Northern Ireland)', section: 'Headline cost benchmarking', disabled: true },
  { name: 'O1 - Perception - LCRA tenants (Other)', section: 'Key Performance Indicators', disabled: true },
  { name: 'O2 - Perception - LCHO tenants (Other)', section: 'Key Performance Indicators', disabled: true },
  { name: 'O3 - Key Performance Indicators - Management (Other)', section: 'Key Performance Indicators', disabled: true },
  { name: 'S1 - Social Housing Charter (Scotland)', section: 'Social Housing Charter', disabled: true },
  { name: 'S2 - Context (Scotland)', section: 'Social Housing Charter', disabled: true },
  { name: 'S3 - Audited Financial Statements (Scotland)', section: 'Headline cost benchmarking', disabled: true },
  { name: 'W1 - Tenant satisfaction survey (Wales)', section: 'Regulation Survey', disabled: true },
  { name: 'W2 - Regulation survey (Wales)', section: 'Regulation Survey', disabled: true },
  { name: 'W3 - Global Accounts (Wales)', section: 'Headline cost benchmarking', disabled: true },
]

// ---- Side panels -------------------------------------------------------------------------

const allYears = ['2025/2026', '2024/2025', '2023/2024', '2022/2023', '2021/2022', '2020/2021']

type DateSection = { name: string; periods: string[]; allowPreviousYear?: boolean }

const annualDates: DateSection[] = [
  { name: 'Tenant Satisfaction Measures', periods: allYears },
  { name: 'Extra Insight', periods: allYears },
  { name: 'Headline cost benchmarking', periods: allYears.filter((year) => year !== '2021/2022') },
  { name: 'Joint Costs', periods: allYears.slice(0, 4), allowPreviousYear: true },
]

export const peerFilters = {
  stockMax: 60000,
  location: {
    options: ['East Midlands', 'Eastern', 'London', 'North East', 'North West', 'Northern Ireland', 'Other', 'Scotland', 'South East', 'South West', 'Wales', 'West Midlands', 'Yorkshire and Humberside'],
    checked: ['East Midlands', 'Eastern', 'London', 'North East', 'North West', 'Northern Ireland', 'Other', 'Scotland', 'South East', 'South West', 'Wales', 'West Midlands', 'Yorkshire and Humberside'],
    all: true,
  },
  organisationType: {
    options: ['ALMOs', 'Districts', 'Housing Association (LSVT)', 'Housing Association (Traditional)', 'London Boroughs', 'Mets/Unitaries', 'Other'],
    checked: ['Districts', 'London Boroughs', 'Mets/Unitaries'],
    all: false,
  },
  dlo: { options: ['Yes', 'No', 'No data'], checked: ['Yes', 'No', 'No data'], all: false },
}

// ---- Built from the 2027 indicator catalogue ----------------------------------------------

const digits = (kpi: Kpi) => (kpi.kind === 'seconds' || kpi.kind === 'count' ? 0 : kpi.high - kpi.low < 20 ? 1 : 0)

export function formatKpi(kpi: Kpi, value: number) {
  const text = value.toFixed(digits(kpi))
  return kpi.kind === 'percent' ? `${text}%` : text
}

const axisUnits: Record<Kpi['kind'], string | undefined> = { percent: 'Per cent', rate: 'Per 1,000', ratio: 'Per property', days: 'Days', seconds: 'Seconds', score: 'Score', count: undefined, text: undefined }

const descriptors: Record<Kpi['kind'], string> = { percent: '%', rate: 'per 1,000', ratio: 'per property', days: 'days', seconds: 'seconds', score: 'score', count: '', text: '' }

const icons: [string, string][] = [
  ['repair', 'hm-icon-pi-6'], ['re-let', 'hm-icon-pi-12'], ['days', 'hm-icon-pi-12'], ['seconds', 'hm-icon-pi-12'],
  ['arrears', 'hm-icon-pi-8'], ['rent', 'hm-icon-pi-8'], ['satisfaction', 'hm-icon-pi-22'], ['complaint', 'hm-icon-pi-22'],
  ['sickness', 'hm-icon-pi-2'], ['staff', 'hm-icon-pi-2'], ['vacant', 'hm-icon-pi-7'], ['checks', 'hm-icon-pi-7'],
]
const iconFor = (kpi: Kpi) => icons.find(([word]) => kpi.name.toLowerCase().includes(word))?.[1] ?? 'hm-icon-pi-17'

const periodSeed: Record<Period, number> = { quarterly: 40000, annual: 60000 }

/** The peer comparison for one indicator in one period. Same inputs always give the same chart. */
const peerChart = (kpi: Kpi, period: Period): PeerChartData => ({ ...peers(kpi.name, periodSeed[period] + kpi.id, kpi.low, kpi.high), unit: axisUnits[kpi.kind] })

/** The organisation's made-up latest value for an indicator, as shown in the Indicators table. */
export function latestValue(kpi: Kpi, period: Period) {
  if (kpi.kind === 'text' || !kpi[period]) return null
  const chart = peerChart(kpi, period)
  return formatKpi(kpi, chart.values[chart.organisationIndex])
}

function summaryTile(kpi: Kpi, period: Period): SummaryTile {
  const chart = peerChart(kpi, period)
  const value = chart.values[chart.organisationIndex]
  // Quartile 1 is always the best performing quarter of the group.
  const bounds = kpi.lowerIsBetter ? [chart.q1, chart.median, chart.q3] : [chart.q3, chart.median, chart.q1]
  const beats = (bound: number) => (kpi.lowerIsBetter ? value <= bound : value >= bound)
  const rank = ((bounds.findIndex(beats) + 4) % 4) + 1
  const [best, worst] = kpi.lowerIsBetter ? ['<=', '>'] : ['>=', '<']
  // A made-up previous value; a percentage cannot have been above 100.
  const previous = Math.min(value * (kpi.id % 2 ? 0.96 : 1.03), kpi.kind === 'percent' ? 100 : Infinity)
  // The peer group's range, as positions from 0 to 100 along the strip.
  const cuts = [Math.min(...chart.values), chart.q1, chart.median, chart.q3, Math.max(...chart.values)]
  const at = (point: number) => +(((point - cuts[0]) / (cuts[4] - cuts[0] || 1)) * 100).toFixed(2)
  const history = trend(kpi.name, periodSeed[period] + 500 + kpi.id, (kpi.low + kpi.high) / 2, ['1', '2', '3', '4', '5', '6'], [kpi.low, kpi.high]).values
  return {
    title: kpi.name,
    icon: iconFor(kpi),
    rank: rank as 1 | 2 | 3 | 4,
    value: value.toFixed(digits(kpi)),
    descriptor: descriptors[kpi.kind],
    direction: value >= previous ? 'up' : 'down',
    previous: formatKpi(kpi, previous),
    peerMedian: formatKpi(kpi, chart.median),
    theme: kpi.theme,
    change: formatKpi(kpi, Math.abs(value - previous)),
    strip: {
      bands: cuts.slice(1).map((cut, index) => +(at(cut) - at(cuts[index])).toFixed(2)),
      quartiles: kpi.lowerIsBetter ? [1, 2, 3, 4] : [4, 3, 2, 1],
      median: at(chart.median),
      marker: at(value),
      ticks: [['Q1', formatKpi(kpi, chart.q1)], ['Median', formatKpi(kpi, chart.median)], ['Q3', formatKpi(kpi, chart.q3)]],
    },
    spark: [...history.slice(0, -2).map((point) => point - history[history.length - 1] + value), previous, value],
    quartiles: [...bounds.map((bound) => `${best} ${formatKpi(kpi, bound)}`), `${worst} ${formatKpi(kpi, bounds[2])}`] as [string, string, string, string],
  }
}

const find = (start: string, theme?: string) => {
  const kpi = kpis.find((item) => item.name.startsWith(start) && (!theme || item.theme === theme))
  if (!kpi) throw new Error(`No indicator starts with "${start}"`)
  return kpi
}

/** Every indicator collected at this frequency as a tile, in catalogue order: the same set the full report charts. */
const summaryTiles = (period: Period) => kpis.filter((kpi) => kpi[period] && !kpi.supporting).map((kpi) => summaryTile(kpi, period))

function bespoke(period: Period, categories: string[], starts: string[]): [TrendData[], TrendData[]] {
  const tiles = starts.map((start) => {
    const kpi = find(start)
    return { ...trend(kpi.name, periodSeed[period] + 500 + kpi.id, (kpi.low + kpi.high) / 2, categories, [kpi.low, kpi.high]), unit: axisUnits[kpi.kind] }
  })
  return [tiles.filter((_, index) => index % 2 === 0), tiles.filter((_, index) => index % 2 === 1)]
}

/** One report section per theme, one peer chart per indicator collected at that frequency. */
const report = (period: Period) =>
  kpiThemes
    .map((name) => ({ name, charts: kpis.filter((kpi) => kpi.theme === name && kpi[period] && !kpi.supporting).map((kpi): ReportChart => peerChart(kpi, period)) }))
    .filter((section) => section.charts.length > 0)

const themeDatasets = (period: Period, section: string): Dataset[] =>
  kpiThemes.filter((theme) => kpis.some((kpi) => kpi.theme === theme && kpi[period])).map((name) => ({ name, section }))

function analyse(period: Period, start: string) {
  const kpi = find(start)
  return { ...strip(kpi.name, periodSeed[period] + 900, kpi.low, kpi.high, digits(kpi)), unit: axisUnits[kpi.kind] as string | undefined }
}

// ---- Analyse: one or two indicators in detail ----------------------------------------------

/** The indicators that can be analysed for a period, by theme: the same set the summary and report show. */
export const analyseIndicators = (period: Period) =>
  kpiThemes
    .map((theme) => ({ theme, indicators: kpis.filter((kpi) => kpi.theme === theme && kpi[period] && !kpi.supporting).map(({ id, name }) => ({ id, name })) }))
    .filter((group) => group.indicators.length > 0)

/** Everything Analyse draws for one indicator: its peers, its history and its headline figures. */
export function analyseIndicator(id: number, period: Period) {
  const kpi = kpis.find((item) => item.id === id && item[period] && !item.supporting)
  if (!kpi) return null
  const chart = peerChart(kpi, period)
  const history = trend(kpi.name, periodSeed[period] + 500 + kpi.id, (kpi.low + kpi.high) / 2, period === 'quarterly' ? ytd : years, [kpi.low, kpi.high])
  const better = kpi.lowerIsBetter ? chart.organisationIndex + 1 : chart.values.length - chart.organisationIndex
  return { id: kpi.id, name: kpi.name, theme: kpi.theme, lowerIsBetter: kpi.lowerIsBetter, peers: chart, trend: { ...history, unit: axisUnits[kpi.kind] }, tile: summaryTile(kpi, period), position: better, of: chart.values.length }
}

/** Where Analyse opens. */
export const analyseStart = find('Overall satisfaction (TP01)', 'TSM Perception (LCRA)').id

// ---- One bundle per period ---------------------------------------------------------------

export const reportingData = {
  quarterly: {
    label: 'Quarterly',
    summaryTitle: 'Quarterly summary',
    reportTitle: 'Full quarterly report',
    latest: 'Q2 2026/27 (year to date)',
    summary: summaryTiles('quarterly') as SummaryTile[],
    vfm: null,
    bespoke: bespoke('quarterly', ytd, [
      'Overall satisfaction (TP01)', 'Proportion of non-emergency responsive repairs', 'Emergency hazards resolved within 24 hours',
      'Proportion of stage one complaints responded', 'Average re-let time in days (standard', 'Percentage of repairs completed right first time',
    ]),
    report: report('quarterly'),
    analyse: analyse('quarterly', 'Overall satisfaction (TP01)'),
    datasets: themeDatasets('quarterly', 'Quarterly YTD'),
    dates: [
      { name: 'TSM Management', periods: ['Q2 2026/27', 'Q1 2026/27', 'Q4 2025/26 (annual)', 'Q3 2025/26'] },
      { name: 'TSM Perception', periods: ['Q2 2026/27', 'Q1 2026/27', 'Q4 2025/26 (annual)', 'Q3 2025/26'] },
      { name: "Awaab's Law", periods: ['Q2 2026/27', 'Q1 2026/27'] },
      { name: 'Extra Insight', periods: ['Q2 2026/27', 'Q1 2026/27', 'Q4 2025/26 (annual)', 'Q3 2025/26'] },
    ] as DateSection[],
  },
  annual: {
    label: 'Annual',
    summaryTitle: 'Annual summary',
    reportTitle: 'Full annual report',
    latest: '2025/2026',
    // The catalogue's themes, then the cost tiles kept from the live summary, which the 2027 catalogue does not cover.
    summary: [...summaryTiles('annual'), ...annualSummary.flat().filter((tile) => /CPU/.test(tile.title)).map((tile) => ({ ...tile, theme: 'Costs' }))] as SummaryTile[],
    vfm: vfmSections as typeof vfmSections | null,
    bespoke: annualBespoke,
    // The catalogue's themes, then the cost charts from the live report under a heading of our own.
    report: [...report('annual'), { name: 'Costs', charts: annualReport.flatMap((section) => section.charts).filter((chart) => chart.kind !== 'nodata' && /CPU|cost/i.test(chart.title)) }],
    analyse: { ...strip('GN units owned and/or managed', 901, 1500, 47500, 0), unit: undefined as string | undefined },
    datasets: annualDatasets,
    dates: annualDates,
  },
} satisfies Record<Period, unknown>

/** Shared by both periods (Rachel, 17 December 2026). */
export const peerGroupName = 'HouseMark defined peer group'

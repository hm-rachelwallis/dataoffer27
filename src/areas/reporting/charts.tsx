// Reporting's charts, drawn with Highcharts (Rachel, 17 December 2026). The live site also uses
// Highcharts, with its default styling and one chart type for almost everything; here each chart
// uses the type that suits its comparison. Highcharts needs a commercial licence for commercial
// use. Colours are the live site's own.
import Highcharts from 'highcharts'
import 'highcharts/highcharts-more'
import 'highcharts/modules/accessibility'
import { HighchartsReact } from 'highcharts-react-official'
import { createElement } from 'react'
import { reportingOrganisation, type PeerChartData, type StackedChartData, type TrendData } from '../../fixtures/reporting'

const INK = '#291a5f'
const BLUE = '#0664ff'
const PEER = '#9db4dc'
const BAND = '#e6efff'
const MUTED = '#5f6b7a'
const GRID = '#eceef2'
const STACK = [INK, BLUE, '#8db8ff']

const text = (color: string, fontSize: string, fontWeight = '400') => ({ color, fontSize, fontWeight, fontFamily: 'Roboto, sans-serif' })

const tooltip: Highcharts.TooltipOptions = { backgroundColor: '#ffffff', borderColor: '#d5d9e0', borderRadius: 6, shadow: false, style: text('#222b36', '12px') }

/** What every chart shares: quiet axes, no credits, a left-aligned title that wraps. */
function base(title: string, height: number, type?: string): Highcharts.Options {
  return {
    chart: { type, height, backgroundColor: '#ffffff', spacing: [16, 20, 14, 14], style: { fontFamily: 'Roboto, sans-serif' }, animation: false },
    title: { text: title, align: 'left', margin: 18, style: text('#222b36', '16px', '500') },
    credits: { enabled: false },
    legend: { enabled: false },
    tooltip,
    plotOptions: { series: { animation: false } },
    accessibility: { description: title },
  }
}

const axis = (unit?: string): Highcharts.YAxisOptions => ({
  title: { text: unit, style: text(MUTED, '11px') },
  gridLineColor: GRID,
  labels: { style: text(MUTED, '11px') },
})

const categoryAxis = (categories: string[]): Highcharts.XAxisOptions => ({
  categories,
  lineColor: '#d5d9e0',
  tickLength: 0,
  labels: { style: text(MUTED, '11px') },
})

/** Keeps the live page's `highcharts-chart` host element, which its tile layout selects on. */
function Chart({ options, tile }: { options: Highcharts.Options; tile?: boolean }) {
  return createElement('highcharts-chart', { className: tile ? 'tile-chart dx-chart' : 'dx-chart' }, <HighchartsReact highcharts={Highcharts} options={options} />)
}

const round = (value: number) => Highcharts.numberFormat(value, Math.abs(value) >= 100 ? 0 : 1)

/**
 * Small tile: the organisation over time as a line, on a band for the middle half of peers and a
 * dashed peer median. Live draws columns with three floating bars for the quartiles.
 */
export function TrendChart({ data }: { data: TrendData }) {
  const options: Highcharts.Options = {
    ...base(data.title, 268),
    xAxis: categoryAxis(data.categories),
    yAxis: axis(data.unit),
    legend: { enabled: true, align: 'left', verticalAlign: 'bottom', margin: 6, padding: 0, itemStyle: text(MUTED, '11px'), symbolRadius: 2 },
    tooltip: { ...tooltip, shared: true },
    series: [
      {
        type: 'arearange',
        name: 'Middle half of peers',
        // The made-up quartiles are drawn independently, so the band is taken around the median too.
        data: data.categories.map((_, index) => [Math.min(data.q1[index], data.median[index], data.q3[index]), Math.max(data.q1[index], data.median[index], data.q3[index])]),
        color: BAND,
        fillOpacity: 1,
        lineWidth: 0,
        marker: { enabled: false },
        enableMouseTracking: false,
      },
      { type: 'line', name: 'Peer median', data: data.median, color: MUTED, dashStyle: 'ShortDash', lineWidth: 1.5, marker: { enabled: false } },
      { type: 'line', name: reportingOrganisation, data: data.values, color: BLUE, lineWidth: 2.5, marker: { enabled: true, radius: 4, symbol: 'circle' } },
    ],
  }
  return <Chart options={options} tile />
}

/**
 * Report: every peer as a dot in rank order, the organisation picked out and labelled, on a band
 * for the middle half of peers with the median marked. Live draws 42 columns from zero with
 * rotated names, so indicators that sit between 96% and 100% all look the same; dots let the
 * axis start near the data.
 */
export function PeerBarChart({ data }: { data: PeerChartData }) {
  const organisation = data.values[data.organisationIndex]
  const options: Highcharts.Options = {
    ...base(data.title, 400, 'scatter'),
    xAxis: {
      title: { text: `${data.values.length} peers, lowest to highest`, style: text(MUTED, '11px') },
      labels: { enabled: false },
      tickLength: 0,
      lineColor: '#d5d9e0',
      min: -1,
      max: data.values.length,
    },
    yAxis: {
      ...axis(data.unit),
      plotBands: [{ from: data.q1, to: data.q3, color: BAND, label: { text: 'Middle half of peers', align: 'left', x: 8, y: 14, style: text(MUTED, '11px') } }],
      plotLines: [{ value: data.median, color: INK, width: 1.5, dashStyle: 'ShortDash', zIndex: 3, label: { text: `Median ${round(data.median)}`, align: 'right', x: -8, y: -6, style: text(INK, '11px', '500') } }],
    },
    tooltip: {
      ...tooltip,
      headerFormat: '',
      pointFormat: `<b>{point.name}</b><br/>{point.y}${data.unit ? ` (${data.unit.toLowerCase()})` : ''}<br/>Position {point.position} of ${data.values.length}`,
    },
    series: [
      {
        type: 'scatter',
        name: 'Peers',
        color: data.colour ?? PEER,
        marker: { symbol: 'circle', radius: 5 },
        data: data.values.map((y, x) => ({ x, y, name: data.names[x], position: x + 1 })).filter((_, index) => index !== data.organisationIndex),
      },
      {
        type: 'scatter',
        name: reportingOrganisation,
        color: BLUE,
        zIndex: 5,
        marker: { symbol: 'circle', radius: 8, lineColor: '#ffffff', lineWidth: 2 },
        data: [{ x: data.organisationIndex, y: organisation, name: data.names[data.organisationIndex], position: data.organisationIndex + 1 }],
        dataLabels: { enabled: true, format: `${reportingOrganisation}: ${round(organisation)}`, y: -12, style: { ...text(BLUE, '12px', '500'), textOutline: '2px #ffffff' } },
      },
      // `position` is our own field on each point, for the tooltip.
    ] as Highcharts.SeriesOptionsType[],
  }
  return <Chart options={options} />
}

/** Report: a measure split into its parts, the landlord beside the peer group for each period. */
export function StackedChart({ data }: { data: StackedChartData }) {
  const stacks = ['Landlord', 'Peer group']
  const options: Highcharts.Options = {
    ...base(data.title, 400, 'column'),
    xAxis: categoryAxis(data.categories),
    yAxis: {
      ...axis(),
      stackLabels: { enabled: true, format: '{stack}', style: { ...text(MUTED, '10px'), textOutline: 'none' } },
    },
    legend: { enabled: true, align: 'left', verticalAlign: 'bottom', itemStyle: text(MUTED, '12px'), symbolRadius: 2 },
    plotOptions: { column: { stacking: 'normal', borderWidth: 0, borderRadius: 2, groupPadding: 0.12, pointPadding: 0.04 }, series: { animation: false } },
    tooltip: { ...tooltip, headerFormat: '<b>{point.key}</b>, {series.options.stack}<br/>', pointFormat: '{series.name}: <b>{point.y}</b>' },
    series: data.series.flatMap(({ name }, seriesIndex) =>
      stacks.map(
        (stack, stackIndex): Highcharts.SeriesColumnOptions => ({
          type: 'column',
          id: `${name}-${stackIndex}`,
          name,
          stack,
          color: STACK[seriesIndex % STACK.length],
          opacity: stackIndex === 0 ? 1 : 0.55,
          linkedTo: stackIndex === 0 ? undefined : `${name}-0`,
          data: data.groups.map((group) => group[stackIndex][seriesIndex]),
        }),
      ),
    ),
  }
  return <Chart options={options} />
}

/**
 * Analyse: the spread of peers as a box plot with every peer as a dot beneath it, and the
 * organisation marked. Live draws overlapping squares along one axis with three vertical lines.
 */
export function StripChart({ data }: { data: { title: string; values: number[]; organisationValue: number; q1: number; median: number; q3: number; unit?: string } }) {
  const low = Math.min(...data.values)
  const high = Math.max(...data.values)
  const shared = base(data.title, 360)
  const options: Highcharts.Options = {
    ...shared,
    chart: { ...shared.chart, inverted: true },
    xAxis: { categories: ['Spread', 'Each peer'], lineWidth: 0, tickLength: 0, labels: { style: text(MUTED, '11px') }, min: 0, max: 1 },
    yAxis: axis(data.unit),
    legend: { enabled: true, align: 'left', verticalAlign: 'bottom', itemStyle: text(MUTED, '12px') },
    series: [
      {
        type: 'boxplot',
        name: 'Peer group (lowest, quartiles, median, highest)',
        color: INK,
        fillColor: BAND,
        medianColor: INK,
        medianWidth: 3,
        whiskerLength: '40%',
        pointWidth: 46,
        data: [[low, data.q1, data.median, data.q3, high]],
        tooltip: { headerFormat: '', pointFormat: 'Lowest {point.low}<br/>Lower quartile {point.q1}<br/>Median <b>{point.median}</b><br/>Upper quartile {point.q3}<br/>Highest {point.high}' },
      },
      {
        type: 'scatter',
        name: 'Peers',
        color: PEER,
        marker: { symbol: 'circle', radius: 5 },
        jitter: { x: 0.18 },
        data: data.values.map((y) => [1, y]),
        tooltip: { headerFormat: '', pointFormat: 'Peer: <b>{point.y}</b>' },
      },
      {
        type: 'scatter',
        name: reportingOrganisation,
        color: BLUE,
        zIndex: 5,
        marker: { symbol: 'diamond', radius: 10, lineColor: '#ffffff', lineWidth: 2 },
        data: [[1, data.organisationValue]],
        dataLabels: { enabled: true, format: `${reportingOrganisation}: {point.y}`, y: -14, style: { ...text(BLUE, '12px', '500'), textOutline: '2px #ffffff' } },
        tooltip: { headerFormat: '', pointFormat: `${reportingOrganisation}: <b>{point.y}</b>` },
      },
    ],
  }
  return <Chart options={options} />
}

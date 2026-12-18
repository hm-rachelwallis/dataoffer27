// Reporting's charts, drawn with Highcharts (Rachel, 17 December 2026). The live site also uses
// Highcharts, with its default styling and one chart type for almost everything; here each chart
// uses the type that suits its comparison. Highcharts needs a commercial licence for commercial
// use. Colours are the live site's own.
import Highcharts from 'highcharts'
import 'highcharts/highcharts-more'
import 'highcharts/modules/accessibility'
import { HighchartsReact } from 'highcharts-react-official'
import { createElement, type ReactNode } from 'react'
import type { TileChartType } from './chartTypes'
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
function Chart({ options }: { options: Highcharts.Options }) {
  return createElement('highcharts-chart', { className: 'dx-chart' }, <HighchartsReact highcharts={Highcharts} options={options} />)
}

const round = (value: number) => Highcharts.numberFormat(value, Math.abs(value) >= 100 ? 0 : 1)

const tileLegend: Highcharts.LegendOptions = { enabled: true, align: 'left', verticalAlign: 'bottom', margin: 6, padding: 0, itemStyle: text(MUTED, '11px'), symbolRadius: 2 }

/** Tile charts carry no title of their own: the tile's header row holds it, beside the chart-type button. */
const TILE = 268
const TILE_HEAD = 52
const tileBase = (title: string, type?: string): Highcharts.Options => ({ ...base(title, TILE - TILE_HEAD, type), title: { text: undefined }, chart: { ...base(title, TILE - TILE_HEAD, type).chart, spacing: [4, 16, 12, 12] } })

/** The organisation over time as a line, on a band for the middle half of peers and a dashed peer median. */
function lineOptions(data: TrendData): Highcharts.Options {
  return {
    ...tileBase(data.title),
    xAxis: categoryAxis(data.categories),
    yAxis: axis(data.unit),
    legend: tileLegend,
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
}

/** The organisation as a column for each period, with the peer median as a line across them. */
function columnOptions(data: TrendData): Highcharts.Options {
  return {
    ...tileBase(data.title),
    xAxis: categoryAxis(data.categories),
    yAxis: axis(data.unit),
    legend: tileLegend,
    tooltip: { ...tooltip, shared: true },
    plotOptions: { column: { borderWidth: 0, borderRadius: 2, pointPadding: 0.15 }, series: { animation: false } },
    series: [
      { type: 'column', name: reportingOrganisation, data: data.values, color: BLUE },
      { type: 'line', name: 'Peer median', data: data.median, color: INK, dashStyle: 'ShortDash', lineWidth: 1.5, marker: { enabled: true, radius: 3, symbol: 'diamond' } },
    ],
  }
}

/** The peer group's spread for each period as a box, with the organisation as a dot on it. */
function boxOptions(data: TrendData): Highcharts.Options {
  const boxes = data.categories.map((_, index) => {
    const [q1, median, q3] = [data.q1[index], data.median[index], data.q3[index]].sort((a, b) => a - b)
    // The fixture holds quartiles only, so the whiskers are drawn at a made-up distance beyond them.
    const reach = (q3 - q1) * 0.7
    // A percentage cannot pass 100.
    const top = data.unit === 'Per cent' ? Math.min(100, q3 + reach) : q3 + reach
    return [+(q1 - reach).toPrecision(3), q1, median, q3, +top.toPrecision(3)]
  })
  return {
    ...tileBase(data.title),
    xAxis: categoryAxis(data.categories),
    yAxis: { ...axis(data.unit), max: data.unit === 'Per cent' ? 100 : undefined, endOnTick: data.unit !== 'Per cent' },
    legend: tileLegend,
    series: [
      { type: 'boxplot', name: 'Peer group', data: boxes, color: INK, fillColor: BAND, medianColor: INK, medianWidth: 2, whiskerLength: '40%' },
      { type: 'scatter', name: reportingOrganisation, data: data.values.map((y, x) => [x, y]), color: BLUE, zIndex: 5, marker: { symbol: 'circle', radius: 6, lineColor: '#ffffff', lineWidth: 2 }, tooltip: { headerFormat: '', pointFormat: `${reportingOrganisation}: <b>{point.y}</b>` } },
    ],
  }
}

/**
 * The latest period only: the organisation's value on a half dial that runs across the peer
 * group's range. Drawn as a half pie, which sizes itself to the tile.
 */
function gaugeOptions(data: TrendData): Highcharts.Options {
  const last = data.categories.length - 1
  const all = [...data.values, ...data.q1, ...data.q3]
  const span = Math.max(...all) - Math.min(...all) || 1
  const min = Math.floor(Math.min(...all) - span * 0.1)
  const max = Math.ceil(Math.max(...all) + span * 0.1)
  const value = data.values[last]
  return {
    ...tileBase('', 'pie'),
    title: {
      text: `<span style="font-size:30px;font-weight:700;color:${INK}">${value}</span><br/><span style="font-size:11px;color:${MUTED}">${data.categories[last]} · peer median ${data.median[last]}</span>`,
      align: 'center',
      verticalAlign: 'middle',
      y: 56,
      style: text(MUTED, '11px'),
    },
    subtitle: { text: `${min} to ${max}${data.unit ? ` ${data.unit.toLowerCase()}` : ''}`, align: 'center', verticalAlign: 'bottom', y: 4, style: text(MUTED, '11px') },
    tooltip: { enabled: false },
    plotOptions: {
      pie: { startAngle: -90, endAngle: 90, center: ['50%', '88%'], size: '165%', innerSize: '68%', borderWidth: 0, dataLabels: { enabled: false }, enableMouseTracking: false },
      series: { animation: false },
    },
    series: [
      {
        type: 'pie',
        name: reportingOrganisation,
        data: [
          { name: reportingOrganisation, y: Math.max(0, value - min), color: BLUE },
          { name: 'Rest of the range', y: Math.max(0, max - value), color: '#e3e8f2' },
        ],
      },
    ],
    accessibility: { description: `${data.title}: ${value}` },
  }
}

/** The latest period as a figure, with the peer median and the move since the period before. */
function InfoTile({ data }: { data: TrendData }) {
  const last = data.categories.length - 1
  const move = +(data.values[last] - data.values[last - 1]).toPrecision(3)
  return (
    <div className="dx-infotile">
      <div className="dx-infotile__value">
        {data.values[last]}
        {data.unit && <span>{data.unit.toLowerCase()}</span>}
      </div>
      <div className="dx-infotile__line">
        Peer median <b>{data.median[last]}</b> · {data.categories[last]}
      </div>
      <div className="dx-infotile__line">
        {move === 0 ? 'No change' : `${move > 0 ? 'Up' : 'Down'} ${Math.abs(move)}`} since {data.categories[last - 1]}
      </div>
    </div>
  )
}

const tileOptions = { line: lineOptions, column: columnOptions, box: boxOptions, gauge: gaugeOptions }

/**
 * Small tile: one indicator over time, drawn as the chosen type, under a header row with the
 * title and any `action` (the chart-type button). Live draws columns with three floating bars
 * for the quartiles.
 */
export function TrendChart({ data, type = 'line', action }: { data: TrendData; type?: TileChartType; action?: ReactNode }) {
  return createElement(
    'highcharts-chart',
    { className: 'tile-chart dx-chart dx-tilechart' },
    <div className="dx-tilehead">
      <h3 title={data.title}>{data.title}</h3>
      {action}
    </div>,
    type === 'info' ? <InfoTile data={data} /> : <HighchartsReact key={type} highcharts={Highcharts} options={tileOptions[type](data)} />,
  )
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

/** Analyse: one indicator over time at full size, as the Bespoke trend tile draws it. */
export function TrendDetailChart({ data }: { data: TrendData }) {
  return <Chart options={{ ...lineOptions(data), ...{ chart: base(data.title, 400).chart, title: base(data.title, 400).title } }} />
}

/**
 * Analyse: two indicators against each other, one dot per peer, with the organisation picked out
 * and each indicator's peer median drawn as a line, so the plot reads as four quarters.
 */
export function ScatterChart({ x, y }: { x: PeerChartData; y: PeerChartData }) {
  const other = new Map(y.names.map((name, index) => [name, y.values[index]]))
  const points = x.names.map((name, index) => ({ name, x: x.values[index], y: other.get(name) ?? 0 }))
  const own = points.find((point) => point.name === reportingOrganisation)
  const median = (value: number, vertical: boolean): Highcharts.XAxisPlotLinesOptions => ({
    value,
    color: INK,
    width: 1.5,
    dashStyle: 'ShortDash',
    zIndex: 3,
    label: { text: `Median ${round(value)}`, rotation: 0, align: vertical ? 'left' : 'right', x: vertical ? 6 : -6, y: vertical ? 12 : -6, style: text(INK, '11px', '500') },
  })
  const options: Highcharts.Options = {
    ...base(`${y.title} against ${x.title}`, 460, 'scatter'),
    xAxis: { title: { text: `${x.title}${x.unit ? ` (${x.unit.toLowerCase()})` : ''}`, style: text(MUTED, '11px') }, lineColor: '#d5d9e0', tickLength: 0, gridLineWidth: 1, gridLineColor: GRID, labels: { style: text(MUTED, '11px') }, plotLines: [median(x.median, true)] },
    yAxis: { ...axis(), title: { text: `${y.title}${y.unit ? ` (${y.unit.toLowerCase()})` : ''}`, style: text(MUTED, '11px') }, plotLines: [median(y.median, false)] },
    legend: tileLegend,
    tooltip: { ...tooltip, headerFormat: '', pointFormat: `<b>{point.name}</b><br/>${x.title}: {point.x}<br/>${y.title}: {point.y}` },
    series: [
      { type: 'scatter', name: 'Peers', color: PEER, marker: { symbol: 'circle', radius: 5 }, data: points.filter((point) => point !== own) },
      {
        type: 'scatter',
        name: reportingOrganisation,
        color: BLUE,
        zIndex: 5,
        marker: { symbol: 'circle', radius: 8, lineColor: '#ffffff', lineWidth: 2 },
        data: own ? [own] : [],
        dataLabels: { enabled: true, format: reportingOrganisation, y: -12, style: { ...text(BLUE, '12px', '500'), textOutline: '2px #ffffff' } },
      },
    ],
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

// SVG charts drawn to the measurements of the live site's Highcharts output (sizes, colours,
// fonts, class names). Highcharts itself is not a dependency: it needs a commercial licence.
import { createElement, useCallback, useState, type ReactNode } from 'react'
import type { PeerChartData, StackedChartData, TrendData } from '../../fixtures/reporting'

const FONT = '"Lucida Grande", "Lucida Sans Unicode", Arial, Helvetica, sans-serif'
const label = { fontSize: 11, fill: '#666666', color: '#666666', cursor: 'default' } as const
const GRID = '#e6e6e6'
const AXIS = '#ccd6eb'

/** The chart's pixel width: measured as soon as its container exists, then kept up to date. */
function useWidth() {
  const [width, setWidth] = useState<number | null>(null)
  const ref = useCallback((element: HTMLDivElement | null) => {
    if (!element) return
    const measure = () => setWidth(Math.max(240, Math.floor(element.getBoundingClientRect().width)))
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => observer.disconnect()
  }, [])
  return [ref, width] as const
}

function niceTicks(min: number, max: number, target = 5) {
  const span = max - min || 1
  const raw = span / target
  const magnitude = 10 ** Math.floor(Math.log10(raw))
  const step = [1, 2, 2.5, 5, 10].map((m) => m * magnitude).find((candidate) => candidate >= raw)!
  const start = Math.floor(min / step) * step
  const end = Math.ceil(max / step) * step
  const ticks: number[] = []
  for (let tick = start; tick <= end + step / 2; tick += step) ticks.push(+tick.toPrecision(12))
  return { ticks, step, min: start, max: ticks[ticks.length - 1] }
}

const tickText = (value: number, step: number) => (step >= 1000 && value !== 0 ? `${value / 1000}k` : `${value}`)

/** Splits a title into lines that fit the chart. 2027 indicator names are far longer than the live ones. */
function wrapTitle(title: string, width: number) {
  const perLine = Math.max(20, Math.floor((width - 20) / 8.6))
  const lines: string[] = []
  for (const word of title.split(' ')) {
    const last = lines[lines.length - 1]
    if (last !== undefined && `${last} ${word}`.length <= perLine) lines[lines.length - 1] = `${last} ${word}`
    else lines.push(word)
  }
  return lines
}

const LINE = 22

/**
 * The wrapper the live page puts around every chart. `children` gets the width and how far a
 * wrapped title has pushed the plot down.
 */
function Frame({ height: baseHeight, title, children }: { height: number; title: string; children: (width: number, shift: number) => ReactNode }) {
  const [ref, width] = useWidth()
  const lines = wrapTitle(title, width ?? 568)
  const shift = (lines.length - 1) * LINE
  const height = baseHeight + shift
  return createElement(
    'highcharts-chart',
    { className: baseHeight === 268 ? 'tile-chart' : undefined },
    <div className="highcharts-chart" style={{ overflow: 'hidden' }} ref={ref}>
      <div className="highcharts-container" style={{ position: 'relative', overflow: 'hidden', width: width ?? '100%', height, textAlign: 'left', lineHeight: 'normal' }}>
        {width !== null && (
        <svg className="highcharts-root" width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ fontFamily: FONT, fontSize: 12 }} role="img" aria-label={title}>
          <rect className="highcharts-background" width={width} height={height} fill="#ffffff" />
          <text className="highcharts-title" x={10} y={24} textAnchor="start" style={{ color: '#333333', fontSize: 18, fill: '#333333', fontFamily: 'roboto' }}>
            {lines.map((line, index) => (
              <tspan key={index} x={10} dy={index === 0 ? 0 : LINE}>
                {line}
              </tspan>
            ))}
          </text>
          {children(width, shift)}
        </svg>
        )}
      </div>
    </div>,
  )
}

type Plot = { left: number; top: number; width: number; height: number }

function YAxis({ plot, ticks, step, y, title = true, unit }: { plot: Plot; ticks: number[]; step: number; y: (value: number) => number; title?: boolean; unit?: string }) {
  return (
    <>
      <g className="highcharts-grid highcharts-yaxis-grid">
        {ticks.map((tick) => (
          <path key={tick} className="highcharts-grid-line" d={`M ${plot.left} ${Math.round(y(tick)) + 0.5} L ${plot.left + plot.width} ${Math.round(y(tick)) + 0.5}`} fill="none" stroke={GRID} strokeWidth={1} />
        ))}
      </g>
      {title && (
        <text className="highcharts-axis-title" textAnchor="middle" transform={`translate(${plot.left - 48},${plot.top + plot.height / 2}) rotate(270)`} style={{ fill: '#666666', color: '#666666' }}>
          {unit ?? 'Values'}
        </text>
      )}
      <g className="highcharts-axis-labels highcharts-yaxis-labels">
        {ticks.map((tick) => (
          <text key={tick} x={plot.left - 15} y={y(tick) + 4} textAnchor="end" style={label}>
            {tickText(tick, step)}
          </text>
        ))}
      </g>
    </>
  )
}

const XLine = ({ plot }: { plot: Plot }) => (
  <path className="highcharts-axis-line" d={`M ${plot.left} ${plot.top + plot.height + 0.5} L ${plot.left + plot.width} ${plot.top + plot.height + 0.5}`} fill="none" stroke={AXIS} strokeWidth={1} />
)

/** Dashboard tile: the organisation's value by year, with peer quartiles and median as bars. */
export function TrendChart({ data }: { data: TrendData }) {
  return (
    <Frame height={268} title={data.title}>
      {(width, shift) => {
        const plot = { left: 74, top: 46 + shift, width: width - 84, height: 186 }
        const all = [...data.values, ...data.q1, ...data.median, ...data.q3]
        const scale = niceTicks(Math.min(...all) * 0.8, Math.max(...all), 4)
        const y = (value: number) => plot.top + plot.height * (1 - (value - scale.min) / (scale.max - scale.min))
        const slot = plot.width / data.categories.length
        const columnWidth = Math.round(slot * 0.483)
        const rangeWidth = Math.round(slot * 0.6)
        const centre = (index: number) => plot.left + slot * (index + 0.5)
        const ranges: [number[], string, number][] = [[data.q1, '#999999', 2.35], [data.median, '#000000', 4.7], [data.q3, '#999999', 2.35]]
        return (
          <>
            <YAxis plot={plot} ticks={scale.ticks} step={scale.step} y={y} unit={data.unit} />
            <XLine plot={plot} />
            <g className="highcharts-series highcharts-series-0 highcharts-column-series">
              {data.values.map((value, index) => (
                <rect key={index} x={Math.round(centre(index) - columnWidth / 2) + 0.5} y={Math.round(y(value)) + 0.5} width={columnWidth} height={Math.max(0, plot.top + plot.height - Math.round(y(value)))} fill="#254E70" stroke="#ffffff" strokeWidth={1} />
              ))}
            </g>
            {ranges.map(([series, fill, thickness], seriesIndex) => (
              <g key={seriesIndex} className={`highcharts-series highcharts-series-${seriesIndex + 1} highcharts-columnrange-series`}>
                {series.map((value, index) => (
                  <rect key={index} x={Math.round(centre(index) - rangeWidth / 2) + 0.5} y={y(value) - thickness / 2} width={rangeWidth} height={thickness} fill={fill} stroke="#ffffff" strokeWidth={1} />
                ))}
              </g>
            ))}
            <g className="highcharts-axis-labels highcharts-xaxis-labels">
              {data.categories.map((year, index) => (
                <text key={year} x={centre(index)} y={plot.top + plot.height + 19} textAnchor="middle" style={label}>
                  {year}
                </text>
              ))}
            </g>
          </>
        )
      }}
    </Frame>
  )
}

/** Report tile: every peer as a column, the organisation in yellow, quartile and median lines. */
export function PeerBarChart({ data }: { data: PeerChartData }) {
  return (
    <Frame height={400} title={data.title}>
      {(width, shift) => {
        const plot = { left: 74, top: 46 + shift, width: width - 84, height: 194 }
        const scale = niceTicks(Math.min(0, ...data.values), Math.max(...data.values), 5)
        const y = (value: number) => plot.top + plot.height * (1 - (value - scale.min) / (scale.max - scale.min))
        const slot = plot.width / data.values.length
        const columnWidth = Math.max(2, Math.round(slot * 0.5))
        const base = data.colour ?? '#0089CF'
        const lines: [number, string, number][] = [[data.median, '#000000', 3], [data.q3, '#999999', 2], [data.q1, '#999999', 2]]
        return (
          <>
            <YAxis plot={plot} ticks={scale.ticks} step={scale.step} y={y} unit={data.unit} />
            <XLine plot={plot} />
            <g className="highcharts-series highcharts-series-0 highcharts-column-series highcharts-color-0">
              {data.values.map((value, index) => {
                const top = Math.round(Math.min(y(value), y(0)))
                const x = Math.round(plot.left + slot * (index + 0.5) - columnWidth / 2) + 0.5
                const fill = index === data.organisationIndex ? (data.colour ? '#0089CF' : '#FECA0A') : base
                return <rect key={index} x={x} y={top + 0.5} width={columnWidth} height={Math.max(1, Math.abs(Math.round(y(0)) - top))} fill={fill} stroke="#ffffff" strokeWidth={1} />
              })}
            </g>
            {lines.map(([value, stroke, strokeWidth], index) => (
              <path key={index} className="highcharts-plot-line" d={`M ${plot.left} ${y(value)} L ${plot.left + plot.width} ${y(value)}`} fill="none" stroke={stroke} strokeWidth={strokeWidth} />
            ))}
            <g className="highcharts-axis-labels highcharts-xaxis-labels">
              {data.names.map((name, index) => {
                const x = plot.left + slot * (index + 0.5) + 3
                const top = plot.top + plot.height + 16
                return (
                  <text key={index} x={x} y={top} textAnchor="end" transform={`rotate(-45 ${x} ${top})`} style={label}>
                    {name}
                  </text>
                )
              })}
            </g>
          </>
        )
      }}
    </Frame>
  )
}

/** Report tile: landlord against peer group by year, as stacked columns with a legend. */
export function StackedChart({ data }: { data: StackedChartData }) {
  return (
    <Frame height={400} title={data.title}>
      {(width, shift) => {
        const plot = { left: 44, top: 46 + shift, width: width - 54, height: 200 }
        const totals = data.groups.flat().map((stack) => stack.reduce((sum, value) => sum + value, 0))
        const scale = niceTicks(0, Math.max(...totals), 4)
        const y = (value: number) => plot.top + plot.height * (1 - (value - scale.min) / (scale.max - scale.min))
        const slot = plot.width / (data.groups.length * 2)
        const columnWidth = Math.min(60, Math.round(slot * 0.32))
        const legendWidths = data.series.map(({ name }) => name.length * 6.6 + 34)
        let legendX = (width - legendWidths.reduce((sum, w) => sum + w, 0)) / 2
        return (
          <>
            <YAxis plot={plot} ticks={scale.ticks} step={scale.step} y={y} title={false} />
            <XLine plot={plot} />
            {data.groups.map((group, groupIndex) =>
              group.map((stack, side) => {
                const centre = plot.left + slot * (groupIndex * 2 + side + 0.5)
                let running = 0
                // Highcharts stacks the first series on top, so draw from the last series up.
                const bars = [...stack.keys()].reverse().map((seriesIndex) => {
                  const from = running
                  running += stack[seriesIndex]
                  return { seriesIndex, top: y(running), bottom: y(from), value: stack[seriesIndex] }
                })
                return (
                  <g key={`${groupIndex}-${side}`}>
                    {bars.map(({ seriesIndex, top, bottom, value }) => (
                      <g key={seriesIndex} className={`highcharts-series-${seriesIndex}`}>
                        <rect x={Math.round(centre - columnWidth / 2) + 0.5} y={top} width={columnWidth} height={Math.max(0, bottom - top)} fill={data.series[seriesIndex].colour} stroke="#ffffff" strokeWidth={1} />
                        <text className="highcharts-data-label" x={centre} y={(top + bottom) / 2 + 4} textAnchor="middle" style={{ fontSize: 11, fontWeight: 'bold', fill: '#ffffff', stroke: '#000000', strokeWidth: 2, paintOrder: 'stroke' }}>
                          {value.toLocaleString('en-GB').replace(/,/g, ' ')}
                        </text>
                      </g>
                    ))}
                    <text x={centre} y={plot.top + plot.height + 19} textAnchor="middle" style={label}>
                      {side === 0 ? 'Landlord' : 'Peer Group'}
                    </text>
                  </g>
                )
              }),
            )}
            {data.categories.map((year, index) => (
              <text key={year} x={plot.left + slot * (index * 2 + 1)} y={plot.top + plot.height + 34} textAnchor="middle" style={label}>
                {year}
              </text>
            ))}
            <g className="highcharts-legend">
              {data.series.map(({ name, colour }, index) => {
                const x = legendX
                legendX += legendWidths[index]
                return (
                  <g key={name} className="highcharts-legend-item">
                    <circle cx={x + 6} cy={323 + shift} r={6} fill={colour} />
                    <text x={x + 21} y={327 + shift} style={{ color: '#333333', cursor: 'pointer', fontSize: 12, fontWeight: 'bold', fill: '#333333' }}>
                      {name}
                    </text>
                  </g>
                )
              })}
            </g>
          </>
        )
      }}
    </Frame>
  )
}

/** Analyse chart: every peer as a square along one value axis, the organisation as a diamond. */
export function StripChart({ data }: { data: { title: string; values: number[]; organisationValue: number; q1: number; median: number; q3: number; unit?: string } }) {
  return (
    <Frame height={400} title={data.title}>
      {(width, shift) => {
        const plot = { left: 10, top: 46 + shift, width: width - 20, height: 300 }
        const scale = niceTicks(0, Math.max(...data.values) * 1.05, 18)
        const x = (value: number) => plot.left + (plot.width * (value - scale.min)) / (scale.max - scale.min)
        const middle = plot.top + plot.height / 2
        const lines: [number, string, number, string][] = [[data.q1, '#D7D7D7', 4, 'Q1'], [data.median, '#000000', 8, `${data.median}`], [data.q3, '#999999', 4, 'Q3']]
        const diamond = x(data.organisationValue)
        return (
          <>
            <g className="highcharts-grid highcharts-yaxis-grid">
              {scale.ticks.map((tick) => (
                <path key={tick} className="highcharts-grid-line" d={`M ${Math.round(x(tick)) + 0.5} ${plot.top} L ${Math.round(x(tick)) + 0.5} ${plot.top + plot.height}`} fill="none" stroke={GRID} strokeWidth={1} />
              ))}
            </g>
            {lines.map(([value, stroke, strokeWidth, text]) => (
              <g key={text}>
                <path className="highcharts-plot-line" d={`M ${x(value)} ${plot.top} L ${x(value)} ${plot.top + plot.height}`} fill="none" stroke={stroke} strokeWidth={strokeWidth} />
                <text className="highcharts-plot-line-label" x={x(value) + 4} y={56 + shift} style={{ fontSize: 10, fill: '#000000' }}>
                  {text}
                </text>
              </g>
            ))}
            <g className="highcharts-markers highcharts-series-0 highcharts-scatter-series highcharts-color-0">
              {data.values.filter((value) => value !== data.organisationValue).map((value, index) => (
                <path key={index} d={`M ${x(value) - 15} ${middle - 15} L ${x(value) + 15} ${middle - 15} L ${x(value) + 15} ${middle + 15} L ${x(value) - 15} ${middle + 15} Z`} fill="#0D3880" stroke="#FFFFFF" strokeWidth={1} />
              ))}
              <path d={`M ${diamond} ${middle - 25} L ${diamond + 25} ${middle} L ${diamond} ${middle + 25} L ${diamond - 25} ${middle} Z`} fill="#0099FF" stroke="#FFFFFF" strokeWidth={1} />
            </g>
            <g className="highcharts-axis-labels highcharts-yaxis-labels">
              {scale.ticks.map((tick, index) => (
                <text key={tick} x={x(tick)} y={plot.top + plot.height + 19} textAnchor={index === 0 ? 'start' : index === scale.ticks.length - 1 ? 'end' : 'middle'} style={label}>
                  {tickText(tick, scale.step)}
                </text>
              ))}
            </g>
            <text className="highcharts-axis-title" x={plot.left + plot.width / 2} y={plot.top + plot.height + 34} textAnchor="middle" style={{ fill: '#666666', color: '#666666', fontSize: 11 }}>
              {data.unit ?? 'Values'}
            </text>
          </>
        )
      }}
    </Frame>
  )
}

import { ChartCandlestick, ChartColumn, ChartLine, ChartScatter, ChevronDown, Gauge, Hotel, RectangleEllipsis, Search, Table2, TrendingDown, TrendingUp } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { Link, Navigate, useLocation, useOutletContext, useSearchParams } from 'react-router'
import { englandOnlyThemes, kpis, kpiThemes, type Frequency } from '../../fixtures/kpis'
import { analyseIndicator, analyseIndicators, analyseStart, latestValue, peerGroupName, peersInGroup, reportingData, type ReportChart, type SummaryTile, type TrendData } from '../../fixtures/reporting'
import { periods, reportingPages, useReporting } from './period'
import { PeerBarChart, ScatterChart, StackedChart, StripChart, TrendChart, TrendDetailChart } from './charts'
import { tileChartTypes, type TileChartType } from './chartTypes'
import type { ShellContext } from './ReportingShell'
import { Tag } from './Tag'

// ---- Shared page pieces ------------------------------------------------------------------

function ManageDropdown({ noun }: { noun: string }) {
  const [open, setOpen] = useState(false)
  return (
    <Tag is="manage-dropdown">
      <div className="manage-dropdown">
        <div className={`icon${open ? ' active' : ''}`} onClick={() => setOpen(!open)}>
          <i className="fas fa-bars" />
        </div>
        {open && (
          <div className="dropdown-body">
            <div className="item">
              <i className="far fa-folder-open" />
              <div>Load {noun}</div>
            </div>
            <div className="item">
              <i className="far fa-save" />
              <div>Save {noun}</div>
            </div>
          </div>
        )}
      </div>
    </Tag>
  )
}

/**
 * The three links under every page title. They are the one place to see and change the date
 * period and peer group, so they show the values in use.
 */
/**
 * Quarterly / Annual as a filter on the page (Rachel, 17 December 2026), first in the row of
 * filters under the title. It keeps the page; VFM quadrant only has annual data.
 */
function PeriodFilter() {
  const { period } = useReporting()
  const { pathname, search } = useLocation()
  const page = pathname.split('/')[3] ?? 'summary'
  return (
    <div className="dx-period" role="group" aria-label="Reporting period">
      {periods.map((other) => {
        const label = reportingData[other].label
        if (other === period) return <span key={other} className="dx-current" aria-current="true">{label}</span>
        if (page === 'vfm' && !reportingData[other].vfm) return <span key={other} className="dx-off" title="VFM quadrant uses annual data only">{label}</span>
        return <Link key={other} to={`/reporting/${other}/${page}${search}`}>{label}</Link>
      })}
    </div>
  )
}

function HeaderButtons() {
  const { openPanel } = useOutletContext<ShellContext>()
  const { data } = useReporting()
  return (
    <div className="header-buttons">
      <PeriodFilter />
      <button type="button" onClick={() => openPanel('date')}>
        <i className="hm-icon-date-range" />
        {data.latest}
      </button>
      <button type="button" onClick={() => openPanel('peer')}>
        <i className="hm-icon-peer-group" />
        {peerGroupName}
      </button>
      <button type="button" onClick={() => openPanel('peer')}>
        <i className="hm-icon-peer-count" />
        {peersInGroup} peers
      </button>
    </div>
  )
}

/**
 * The page header in the Housemark Hub's style (Rachel, 17 December 2026): breadcrumb, title and
 * one line of description on a pale blue band. The filters, and any views, sit in a white row
 * beneath it. Buttons keep the live look.
 */
function PageHead({ title, subTitle, actions, tabs, report }: { title: string; subTitle: string; actions?: ReactNode; tabs?: ReactNode; report?: boolean }) {
  const { pathname } = useLocation()
  const page = pathname.split('/')[3] ?? 'summary'
  const crumb = reportingPages.find(([path]) => path === page)?.[1] ?? title
  return (
    <div className={`row dashboard-header${report ? ' report-header' : ''}`}>
      <div className="col-12 dx-headcol">
        <div className="dx-head">
          <nav className="dx-crumbs" aria-label="Breadcrumb">
            <Link to="/portal">
              <Hotel size={16} aria-hidden="true" />
              Home
            </Link>
            <span className="dx-crumbs__sep" aria-hidden="true" />
            <span aria-current="page">{crumb}</span>
          </nav>
          <div className="top-row">
            <h1>{title}</h1>
            {actions && <div className="action-buttons">{actions}</div>}
          </div>
          <p className="dx-head__sub">{subTitle}</p>
        </div>
        <div className="header dx-filters">
          <HeaderButtons />
          {tabs}
        </div>
      </div>
    </div>
  )
}

const typeIcons = { line: ChartLine, column: ChartColumn, box: ChartCandlestick, gauge: Gauge, info: RectangleEllipsis }

/** Proposed: the chart-type choice from the live "Select PI and chart type" dialog, as a menu on the tile. */
function ChartTypeMenu({ type, onType }: { type: TileChartType; onType: (type: TileChartType) => void }) {
  const [open, setOpen] = useState(false)
  const Current = typeIcons[type]
  return (
    <div className="dx-typemenu" onBlur={(event) => !event.currentTarget.contains(event.relatedTarget) && setOpen(false)}>
      <button type="button" className="dx-typemenu__trigger" aria-haspopup="menu" aria-expanded={open} aria-label="Change chart type" title="Change chart type" onClick={() => setOpen(!open)}>
        <Current size={18} aria-hidden="true" />
        <ChevronDown size={14} aria-hidden="true" />
      </button>
      {open && (
        <div className="dx-typemenu__menu" role="menu">
          {tileChartTypes.map(([id, label]) => {
            const Icon = typeIcons[id]
            return (
              <button
                key={id}
                type="button"
                role="menuitemradio"
                aria-checked={type === id}
                onClick={() => {
                  onType(id)
                  setOpen(false)
                }}
              >
                <Icon size={18} aria-hidden="true" />
                {label}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

function SmallChartTile({ data, type, onType }: { data: TrendData; type?: TileChartType; onType?: (type: TileChartType) => void }) {
  return (
    <div className="tile tile-height-3">
      <div className="small-chart-tile info-icon-tile icon-hover">
        <div className="icons-hover-wrapper">
          <div className="icons-hover-wrapper-inner bottom">
            <i className="far fa-edit" />
          </div>
        </div>
        <TrendChart data={data} type={type} action={onType && <ChartTypeMenu type={type ?? 'line'} onType={onType} />} />
      </div>
    </div>
  )
}

// ---- Annual summary ----------------------------------------------------------------------

// ---- Summary (proposed): Table and Chart views of every indicator, in the Hub's Monthly Pulse design ----

const tone = (tile: SummaryTile) => ((tile.direction === 'down') === tile.quartiles?.[0].startsWith('<=') ? 'good' : 'bad')

function QuartilePill({ rank }: { rank: SummaryTile['rank'] }) {
  return (
    <span className="dx-q" data-q={rank ?? 'none'} title={rank === null ? 'No data' : `Quartile ${rank}`}>
      {rank === null ? '–' : `Q${rank}`}
    </span>
  )
}

/** The change since the previous period: the Hub's inline delta, green for an improvement. */
function Change({ tile, since }: { tile: SummaryTile; since: string }) {
  return (
    <span className="dx-change" data-tone={tone(tile)}>
      {tile.direction === 'up' ? <TrendingUp size={16} aria-hidden="true" /> : <TrendingDown size={16} aria-hidden="true" />}
      <b>
        {tile.direction === 'up' ? 'Up' : 'Down'} {tile.change ?? `from ${tile.previous}`}
      </b>
      {tile.change && <span>vs {since}</span>}
    </span>
  )
}

/** Where the organisation sits in its peer group's range: the Hub's distribution strip. */
function RangeStrip({ strip }: { strip: NonNullable<SummaryTile['strip']> }) {
  return (
    <div className="dx-strip">
      <div className="dx-strip__track">
        <div className="dx-strip__bar">
          {strip.bands.map((width, index) => (
            <i key={index} data-q={strip.quartiles[index]} style={{ width: `${width}%` }} />
          ))}
        </div>
        <i className="dx-strip__median" style={{ left: `${strip.median}%` }} />
        <i className="dx-strip__marker" style={{ left: `${strip.marker}%` }} />
      </div>
      <div className="dx-strip__ticks">
        {strip.ticks.map(([label, value]) => (
          <span key={label}>
            <span>{label}</span>
            {value}
          </span>
        ))}
      </div>
    </div>
  )
}

function Sparkline({ points }: { points: number[] }) {
  const low = Math.min(...points)
  const span = Math.max(...points) - low || 1
  const line = points.map((point, index) => `${(index / (points.length - 1)) * 120},${(30 - ((point - low) / span) * 26).toFixed(1)}`).join(' ')
  return (
    <svg className="dx-spark" viewBox="0 0 120 32" preserveAspectRatio="none" aria-hidden="true">
      <polygon points={`0,32 ${line} 120,32`} />
      <polyline points={line} />
    </svg>
  )
}

function MetricCard({ tile, frequency, since }: { tile: SummaryTile; frequency: string; since: string }) {
  return (
    <article className="dx-mcard">
      <div className="dx-mcard__chips">
        {tile.theme && <span className="dx-chip dx-chip--theme">{tile.theme}</span>}
        <span className="dx-chip">{frequency}</span>
      </div>
      <h3 className="dx-mcard__name">{tile.title}</h3>
      {tile.rank === null ? (
        <div className="dx-nodata">
          <b>No data available</b>
          <p>Nothing submitted for this period.</p>
        </div>
      ) : (
        <>
          <div className="dx-mcard__headline">
            {tile.value}
            {tile.descriptor && <span className="dx-mcard__unit">{tile.descriptor}</span>}
            <QuartilePill rank={tile.rank} />
          </div>
          {tile.strip && <RangeStrip strip={tile.strip} />}
          <Change tile={tile} since={since} />
        </>
      )}
    </article>
  )
}

function MetricTable({ tiles, latest, showTheme }: { tiles: SummaryTile[]; latest: string; showTheme: boolean }) {
  const tick = (tile: SummaryTile, index: number) => tile.strip?.ticks[index][1] ?? '–'
  return (
    <div className="dx-mtable-wrap">
      <table className="dx-mtable">
        <thead>
          <tr>
            <th>Indicator</th>
            <th>Trend</th>
            <th data-end>Previous</th>
            <th data-end>{latest}</th>
            <th>Quartile</th>
            <th data-end>Q3</th>
            <th data-end>Median</th>
            <th data-end>Q1</th>
          </tr>
        </thead>
        <tbody>
          {tiles.map((tile) => (
            <tr key={`${tile.theme}-${tile.title}`}>
              <td>
                {tile.title}
                {showTheme && tile.theme && <small>{tile.theme}</small>}
              </td>
              <td>{tile.spark && <Sparkline points={tile.spark} />}</td>
              <td data-end>{tile.previous ?? '–'}</td>
              <td data-end>
                <b>{tile.rank === null ? 'NS*' : `${tile.value}${tile.descriptor === '%' ? '%' : ''}`}</b>
              </td>
              <td>
                <QuartilePill rank={tile.rank} />
              </td>
              <td data-end>{tick(tile, 2)}</td>
              <td data-end>{tick(tile, 1)}</td>
              <td data-end>{tick(tile, 0)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

const summaryViews = [
  ['table', 'Table', Table2],
  ['chart', 'Chart', ChartLine],
] as const

const groupings = [
  ['theme', 'Theme'],
  ['quartile', 'Quartile'],
  ['none', 'None'],
] as const

const quartileGroups = ['Quartile 4: the lowest quarter of your peer group', 'Quartile 3', 'Quartile 2', 'Quartile 1: the top quarter of your peer group', 'No data']

/** Splits the tiles under headings. By quartile, the weakest come first: that is where attention goes. */
function groupTiles(tiles: SummaryTile[], by: string) {
  if (by === 'none') return [{ name: '', tiles }]
  const key = (tile: SummaryTile) => (by === 'quartile' ? quartileGroups[tile.rank === null ? 4 : 4 - tile.rank] : (tile.theme ?? 'Other'))
  const names = by === 'quartile' ? quartileGroups : [...new Set(tiles.map(key))]
  return names.map((name) => ({ name, tiles: tiles.filter((tile) => key(tile) === name) })).filter((group) => group.tiles.length > 0)
}

export function SummaryPage() {
  const { period, data } = useReporting()
  const [params, setParams] = useSearchParams()
  const [search, setSearch] = useState('')
  const view = params.get('view') === 'chart' ? 'chart' : 'table'
  const by = groupings.some(([id]) => id === params.get('group')) ? params.get('group')! : 'theme'
  const set = (name: string, value: string, standard: string) =>
    setParams(
      (current) => {
        const next = new URLSearchParams(current)
        if (value === standard) next.delete(name)
        else next.set(name, value)
        return next
      },
      { replace: true },
    )
  const wanted = search.trim().toLowerCase()
  const tiles = data.summary.filter((tile) => !wanted || tile.title.toLowerCase().includes(wanted))
  const since = period === 'quarterly' ? 'prior quarter' : 'prior year'
  return (
    <Tag is="annual-summary-dashboard">
      <div id="annual-summary-dashboard" className="container-fluid dashboard">
        <PageHead
          title={data.summaryTitle}
          subTitle="Every indicator compared with your peer group."
          actions={
            <>
              <button type="button">Download</button>
              <ManageDropdown noun="dashboard" />
            </>
          }
        />
        <div id="annual-repairs-dashboard-body" className="dashboard-body">
          <div id="dashboard-export-wrapper" className="dx-groups">
            <div className="dx-rail">
              <div className="dx-rail__views" role="tablist" aria-label="View">
                {summaryViews.map(([id, label, Icon]) => (
                  <button key={id} type="button" role="tab" aria-selected={view === id} onClick={() => set('view', id, 'table')}>
                    <Icon size={18} aria-hidden="true" />
                    {label}
                  </button>
                ))}
              </div>
              <div className="dx-rail__controls">
                <span className="dx-rail__label">Group by</span>
                <div className="dx-seg">
                  {groupings.map(([id, label]) => (
                    <button key={id} type="button" aria-pressed={by === id} onClick={() => set('group', id, 'theme')}>
                      {label}
                    </button>
                  ))}
                </div>
                <label className="dx-rail__search">
                  <Search size={16} aria-hidden="true" />
                  <input type="search" placeholder="Search indicators" aria-label="Search indicators" value={search} onChange={(event) => setSearch(event.target.value)} />
                </label>
              </div>
            </div>
            <div className="dx-railpanel">
              {tiles.length === 0 && <p className="dx-none">No indicators match "{search}".</p>}
              {groupTiles(tiles, by).map((group) => {
                const body =
                  view === 'chart' ? (
                    <div className="dx-mcard-grid">
                      {group.tiles.map((tile) => (
                        <MetricCard key={`${tile.theme}-${tile.title}`} tile={tile} frequency={data.label} since={since} />
                      ))}
                    </div>
                  ) : (
                    <MetricTable tiles={group.tiles} latest={data.latest} showTheme={by !== 'theme'} />
                  )
                if (!group.name) return <div key={period}>{body}</div>
                return (
                  <details key={`${period}-${by}-${group.name}`} className="dx-group" open>
                    <summary>
                      <ChevronDown size={18} aria-hidden="true" />
                      <span className="dx-group__name">{group.name}</span>
                      <span className="dx-group__count">{group.tiles.length} indicators</span>
                      {by !== 'quartile' && (
                        <span className="dx-group__mix">
                          {([1, 2, 3, 4] as const).map((rank) => {
                            const count = group.tiles.filter((tile) => tile.rank === rank).length
                            return count > 0 ? (
                              <span key={rank} className="dx-q" data-q={rank} title={`${count} in quartile ${rank}`}>
                                Q{rank} · {count}
                              </span>
                            ) : null
                          })}
                        </span>
                      )}
                    </summary>
                    {body}
                  </details>
                )
              })}
              {view === 'table' && data.summary.some((tile) => tile.rank === null) && <p className="dx-note">NS* Not submitted for this period.</p>}
            </div>
          </div>
        </div>
      </div>
    </Tag>
  )
}

// ---- VFM quadrant ------------------------------------------------------------------------

const quadrants = [
  ['red', 'Relatively poor performance', 'High cost'],
  ['yellow', 'Relatively good performance', 'High cost'],
  ['yellow', 'Relatively poor performance', 'Low cost'],
  ['green', 'Relatively good performance', 'Low cost'],
] as const

export function VfmPage() {
  const [open, setOpen] = useState(0)
  const { data, base } = useReporting()
  const vfmSections = data.vfm
  if (!vfmSections) return <Navigate to={`${base}/summary`} replace />
  return (
    <div id="vfm-dashboard" className="container-fluid dashboard">
      <PageHead
        title="VFM quadrant"
        subTitle="Cost against performance for each service area."
        actions={
          <>
            <button type="button">Download</button>
            <ManageDropdown noun="dashboard" />
          </>
        }
      />
      <div id="vfm-dashboard-body" className="dashboard-body">
        <div id="dashboard-export-wrapper">
          <div id="quadrant" className="quadrant">
            <div className="quadrant-wrapper">
              {quadrants.map(([colour, performance, cost], index) => (
                <div key={index} className={`quadrant-wrapper-section ${colour}`}>
                  <span>
                    {performance}
                    <br />
                    {cost}
                  </span>
                </div>
              ))}
              <div className="quadrant-point-container">
                {vfmSections.map(({ name, point }, index) => (
                  <div
                    key={name}
                    id={`VFMDashChart${index + 1}`}
                    className={`quadrant-point${point ? '' : ' hide'}${open === index ? ' selected' : ''}`}
                    style={point ? { left: `${point.left}%`, top: `${point.top}%` } : undefined}
                    title={name}
                    onClick={() => setOpen(index)}
                  >
                    {index + 1}
                  </div>
                ))}
              </div>
            </div>
          </div>
          <span className="quadrant-point-info info-block">
            <span className="fas fa-info-circle" />
            Points will be displayed on the quadrant when there are 8 or more peers in a PI's sample
          </span>
          {vfmSections.map(({ name, charts }, index) => (
            <Tag key={name} is="dashboard-section">
              <div className="col-lg-12">
                <div className="section-name" onClick={() => setOpen(open === index ? -1 : index)}>
                  <span>
                    {index + 1}. {name}
                  </span>
                  <div>
                    <i className={`hm-icon-arrow-left${open === index ? ' hide' : ''}`} />
                    <i className={`hm-icon-arrow${open === index ? '' : ' hide'}`} />
                  </div>
                </div>
                <div className={`row${open === index ? '' : ' hide'}`}>
                  {open === index &&
                    charts.map((chart) => (
                      <div key={chart.title} className="col-lg-6 dashboard-contents">
                        <SmallChartTile data={chart} />
                      </div>
                    ))}
                </div>
              </div>
            </Tag>
          ))}
        </div>
      </div>
    </div>
  )
}

// ---- Bespoke dashboard -------------------------------------------------------------------

/** So the page shows a mix of chart types before anyone has chosen any. */
const startingTypes: TileChartType[] = ['line', 'column', 'box', 'gauge', 'info', 'column']
const typesKey = 'dx-reporting-bespoke-types'

export function BespokePage() {
  const { period, data } = useReporting()
  // The chart type chosen for each tile, by indicator name, kept between visits.
  const [chosen, setChosen] = useState<Record<string, TileChartType>>(() => {
    try {
      return JSON.parse(localStorage.getItem(typesKey) ?? '{}')
    } catch {
      return {}
    }
  })
  const choose = (title: string, type: TileChartType) => {
    const next = { ...chosen, [title]: type }
    setChosen(next)
    localStorage.setItem(typesKey, JSON.stringify(next))
  }
  return (
    <Tag is="bespoke-dashboard">
      <div id="bespoke-dashboard" className="container-fluid dashboard">
        <PageHead
          title="Bespoke dashboard"
          subTitle="The charts you have chosen. Change how each one is drawn from its chart-type button."
          actions={
            <>
              <button type="button" id="change-style-button">
                Layout
              </button>
              <button type="button" id="download-button">
                Download
              </button>
              <ManageDropdown noun="dashboard" />
            </>
          }
        />
        <div id="bespoke-dashboard-body" className="dashboard-body">
          <div id="dashboard-export-wrapper">
            <Tag is="column-dashboard">
              {data.bespoke.map((tiles, index) => (
                <Tag key={`${period}-${index}`} is="column-components-container">
                  <div className={`${index === 0 ? 'col-left' : 'col-right'} dashboard-contents`}>
                    {tiles.map((tile, row) => (
                      <Tag key={tile.title} is="small-chart-tile">
                        <SmallChartTile data={tile} type={chosen[tile.title] ?? startingTypes[(row * 2 + index) % startingTypes.length]} onType={(type) => choose(tile.title, type)} />
                      </Tag>
                    ))}
                  </div>
                </Tag>
              ))}
            </Tag>
          </div>
        </div>
      </div>
    </Tag>
  )
}

// ---- Full annual report ------------------------------------------------------------------

function ChartTile({ chart }: { chart: ReportChart }) {
  return (
    <Tag is="chart-tile">
      <div className="chart-tile icon-hover">
        <div className="icons-hover-wrapper icon-hover-left">
          <div className="icons-hover-wrapper-inner top">
            <i className="far fa-question-circle" />
            <i className="far fa-edit" />
            <i className="far fa-trash-alt" />
          </div>
        </div>
        {chart.kind === 'nodata' ? (
          <div className="no-data">
            <div className="title">{chart.title}</div>
            <div className="content">
              <div>No data available. Your organisation has not provided data for this measure</div>
            </div>
          </div>
        ) : (
          <div>{chart.kind === 'peers' ? <PeerBarChart data={chart} /> : <StackedChart data={chart} />}</div>
        )}
      </div>
    </Tag>
  )
}

export function ReportPage() {
  const { period, data } = useReporting()
  return <Report key={period} title={data.reportTitle} sections={data.report} />
}

const sectionId = (index: number) => `section-${index + 1}`

/** Theme names share long prefixes. The section list shows the prefix once, as a group label. */
function jumpLabel(name: string): [group: string, label: string] {
  if (name.startsWith('TSM ')) return ['TSM', name.slice(4)]
  if (name.startsWith('Extra Insight - ')) return ['Extra Insight', name.slice(16)]
  return ['', name]
}

function Report({ title, sections }: { title: string; sections: { name: string; charts: ReportChart[] }[] }) {
  // Only the first section starts open: a period can have close to a hundred charts.
  const [closed, setClosed] = useState<number[]>(() => sections.map((_, index) => index).slice(1))
  const [current, setCurrent] = useState(0)

  // Mark the section that is under the sticky list as the page scrolls.
  useEffect(() => {
    const onScroll = () => {
      const tops = sections.map((_, index) => document.getElementById(`report-${sectionId(index)}`)?.getBoundingClientRect().top ?? Infinity)
      setCurrent(Math.max(0, tops.findLastIndex((top) => top <= 80)))
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [sections])

  // Sections that share a prefix sit together, so the list wraps between groups, not inside one.
  const jumpGroups: { group: string; items: { index: number; name: string; label: string }[] }[] = []
  sections.forEach(({ name }, index) => {
    const [group, label] = jumpLabel(name)
    const last = jumpGroups[jumpGroups.length - 1]
    if (group && last?.group === group) last.items.push({ index, name, label })
    else jumpGroups.push({ group, items: [{ index, name, label }] })
  })

  return (
    <div id="report">
      <div className="container-fluid">
        <PageHead
          report
          title={title}
          subTitle="Every indicator, compared with each of your peers."
          actions={
            <>
              <button type="button" className="dark-button">
                Reorder
              </button>
              <button type="button">Download</button>
              <ManageDropdown noun="report" />
            </>
          }
        />
      </div>
      <nav className="dx-jump" aria-label="Report sections">
        <div className="dx-jump-row">
          <ul>
            {jumpGroups.map(({ group, items }) => (
              <li key={items[0].index}>
                {group && <span className="dx-jump-group">{group}</span>}
                {items.map(({ index, name, label }) => (
                  <a
                    key={index}
                    href={`#report-${sectionId(index)}`}
                    title={name}
                    aria-label={name}
                    className={index === current ? 'dx-current' : undefined}
                    aria-current={index === current ? 'true' : undefined}
                    onClick={(event) => {
                      event.preventDefault()
                      setClosed(closed.filter((item) => item !== index))
                      document.getElementById(`report-${sectionId(index)}`)?.scrollIntoView({ behavior: 'smooth' })
                    }}
                  >
                    {label}
                  </a>
                ))}
              </li>
            ))}
          </ul>
          <button type="button" className="dx-jump-all" onClick={() => setClosed(closed.length === 0 ? sections.map((_, index) => index) : [])}>
            {closed.length === 0 ? 'Collapse all' : 'Expand all'}
          </button>
        </div>
      </nav>
      <div id="report-body" className="report-body" style={{ paddingTop: 0 }}>
        <div>
          {sections.map(({ name, charts }, index) => {
            const isClosed = closed.includes(index)
            return (
              <div key={name} id={`report-${sectionId(index)}`} className="report-section" style={{ scrollMarginTop: 56 }}>
                <div className="container-fluid">
                  <div className="dashboard-body">
                    <div className="col-12">
                      <div className="section-name dx-section-toggle" onClick={() => setClosed(isClosed ? closed.filter((item) => item !== index) : [...closed, index])}>
                        <span>
                          {name} <small style={{ color: '#6c757d' }}>{charts.length} indicators</small>
                        </span>
                        <i className={`hm-icon-arrow-left${isClosed ? '' : ' hide'}`} />
                        <i className={`hm-icon-arrow${isClosed ? ' hide' : ''}`} />
                      </div>
                      <div id={sectionId(index)} className={`report-charts-container${isClosed ? ' hide' : ''}`}>
                        {!isClosed &&
                          charts.map((chart, chartIndex) => (
                            <div key={chartIndex} id={`${index + 1}-${chartIndex}`}>
                              <ChartTile chart={chart} />
                            </div>
                          ))}
                        <button type="button" className="add-chart">
                          Add chart
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

// ---- Analyse and Datasets ----------------------------------------------------------------

// ---- Analyse (proposed): one indicator in detail, or two against each other -----------------

const analyseCharts = [
  ['ranked', 'Peer comparison', ChartColumn],
  ['box', 'Distribution', ChartCandlestick],
  ['trend', 'Over time', ChartLine],
  ['scatter', 'Scatterplot', ChartScatter],
] as const

type Analysed = NonNullable<ReturnType<typeof analyseIndicator>>

function IndicatorSelect({ label, value, period, onChange }: { label: string; value: number; period: 'quarterly' | 'annual'; onChange: (id: number) => void }) {
  return (
    <label className="dx-field">
      <span>{label}</span>
      <select value={value} onChange={(event) => onChange(Number(event.target.value))}>
        {analyseIndicators(period).map(({ theme, indicators }) => (
          <optgroup key={theme} label={theme}>
            {indicators.map(({ id, name }) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </optgroup>
        ))}
      </select>
    </label>
  )
}

/** The headline figures for one indicator, beside the chart. */
function AnalyseFacts({ indicator, since, axis }: { indicator: Analysed; since: string; axis?: string }) {
  const { tile } = indicator
  return (
    <section className="dx-facts">
      {axis && <span className="dx-chip">{axis}</span>}
      <h3>{indicator.name}</h3>
      <span className="dx-chip dx-chip--theme">{indicator.theme}</span>
      <div className="dx-mcard__headline">
        {tile.value}
        {tile.descriptor && <span className="dx-mcard__unit">{tile.descriptor}</span>}
        <QuartilePill rank={tile.rank} />
      </div>
      {tile.strip && <RangeStrip strip={tile.strip} />}
      <dl>
        <dt>Peer median</dt>
        <dd>{tile.peerMedian}</dd>
        <dt>Position</dt>
        <dd>
          {indicator.position} of {indicator.of}
        </dd>
        <dt>Better is</dt>
        <dd>{indicator.lowerIsBetter ? 'Lower' : 'Higher'}</dd>
      </dl>
      <Change tile={tile} since={since} />
    </section>
  )
}

export function AnalysePage() {
  const { period } = useReporting()
  const [params, setParams] = useSearchParams()
  const set = (changes: Record<string, string>) =>
    setParams(
      (current) => {
        const next = new URLSearchParams(current)
        for (const [name, value] of Object.entries(changes)) next.set(name, value)
        return next
      },
      { replace: true },
    )
  const chart = analyseCharts.find(([id]) => id === params.get('chart'))?.[0] ?? 'ranked'
  const all = analyseIndicators(period).flatMap((group) => group.indicators)
  // An indicator that is not collected at this frequency falls back to where Analyse opens.
  const first = analyseIndicator(Number(params.get('pi')), period) ?? analyseIndicator(analyseStart, period) ?? analyseIndicator(all[0].id, period)!
  const second = analyseIndicator(Number(params.get('with')), period) ?? analyseIndicator(all.find(({ id }) => id !== first.id)!.id, period)!
  const since = period === 'quarterly' ? 'prior quarter' : 'prior year'
  const box = { title: first.name, values: first.peers.values, organisationValue: first.peers.values[first.peers.organisationIndex], q1: +first.peers.q1.toPrecision(4), median: +first.peers.median.toPrecision(4), q3: +first.peers.q3.toPrecision(4), unit: first.peers.unit }
  return (
    <div className="container-fluid">
      <PageHead title="Analyse" subTitle="Choose an indicator and a chart type to look at it in detail, or two indicators to plot against each other." />
      <div className="row dashboard">
        <div className="analysis-body dx-analyse">
          <div className="dx-analyse__controls">
            <IndicatorSelect label={chart === 'scatter' ? 'Indicator (across)' : 'Indicator'} value={first.id} period={period} onChange={(id) => set({ pi: String(id) })} />
            {chart === 'scatter' && <IndicatorSelect label="Compare with (up)" value={second.id} period={period} onChange={(id) => set({ with: String(id) })} />}
            <div className="dx-field">
              <span>Chart type</span>
              <div className="dx-seg" role="group" aria-label="Chart type">
                {analyseCharts.map(([id, label, Icon]) => (
                  <button key={id} type="button" aria-pressed={chart === id} onClick={() => set({ chart: id })}>
                    <Icon size={16} aria-hidden="true" />
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div className="dx-analyse__body">
            <div className="chart-tile dx-analyse__chart" key={`${period}-${chart}-${first.id}-${second.id}`}>
              {chart === 'ranked' && <PeerBarChart data={first.peers} />}
              {chart === 'box' && <StripChart data={box} />}
              {chart === 'trend' && <TrendDetailChart data={first.trend} />}
              {chart === 'scatter' && <ScatterChart x={first.peers} y={second.peers} />}
            </div>
            <aside className="dx-analyse__facts">
              <AnalyseFacts indicator={first} since={since} axis={chart === 'scatter' ? 'Across' : undefined} />
              {chart === 'scatter' && <AnalyseFacts indicator={second} since={since} axis="Up" />}
            </aside>
          </div>
        </div>
      </div>
    </div>
  )
}

export function DatasetsPage() {
  const [search, setSearch] = useState('')
  const [checked, setChecked] = useState<string[]>([])
  const { period, data } = useReporting()
  const rows = data.datasets.filter(({ name, section }) => `${name} ${section}`.toLowerCase().includes(search.toLowerCase()))
  const enabled = rows.filter((row) => !row.disabled).map((row) => row.name)
  const allChecked = enabled.length > 0 && enabled.every((name) => checked.includes(name))
  // The list of indicators lives here as a second view (Rachel, 17 December 2026); the live page has only the download list.
  const [params] = useSearchParams()
  const view = params.get('view') === 'indicators' ? 'indicators' : 'download'
  const count = kpis.filter((kpi) => kpi[period]).length
  const tabs = (
    <nav className="dx-tabs" aria-label="Datasets views">
      <Link to="?" className={view === 'download' ? 'dx-current' : undefined} aria-current={view === 'download' ? 'page' : undefined}>
        Download datasets
      </Link>
      <Link to="?view=indicators" className={view === 'indicators' ? 'dx-current' : undefined} aria-current={view === 'indicators' ? 'page' : undefined}>
        Indicators <small>{count}</small>
      </Link>
    </nav>
  )
  return (
    <div className="container-fluid">
      <PageHead title="Datasets" subTitle="Select the sets you wish to download in Excel format, or view the latest indicators." tabs={tabs} />
      {view === 'indicators' ? <IndicatorsTable /> : (
      <div className="row dashboard">
        <div className="analysis-body">
          <div className="col-12">
            <div className="search-bar">
              <input id="search" type="search" placeholder="Search datasets" value={search} onChange={(event) => setSearch(event.target.value)} />
            </div>
            <div className="data-sets-table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th id="dataset-checked">
                      <input type="checkbox" checked={allChecked} onChange={() => setChecked(allChecked ? [] : enabled)} />
                      <i className="fas fa-sort" />
                    </th>
                    <th id="dataset-name">
                      Dataset name
                      <i className="fas fa-sort" />
                    </th>
                    <th id="dataset-section-name">
                      Section name
                      <i className="fas fa-sort" />
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map(({ name, section, disabled }) => (
                    <tr key={name}>
                      <td className="checkbox">
                        <input
                          type="checkbox"
                          disabled={disabled}
                          checked={checked.includes(name)}
                          onChange={() => setChecked(checked.includes(name) ? checked.filter((item) => item !== name) : [...checked, name])}
                        />
                      </td>
                      <td className={`name${disabled ? ' disabled' : ''}`}>
                        {name}
                        {disabled && <i className="hm-icon-help" />}
                      </td>
                      <td className={`name${disabled ? ' disabled' : ''}`}>{section}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
      )}
    </div>
  )
}

// ---- Indicators (new in the prototype) ---------------------------------------------------

/** Monthly is shown for information: those indicators are also collected through Pulse. */
const frequencyColumns: [Frequency, string][] = [['monthly', 'Monthly (Pulse)'], ['quarterly', 'Quarterly'], ['annual', 'Annual']]

/** Every 2027 indicator by theme, showing how often each is collected and the latest value. Shown inside Datasets. */
function IndicatorsTable() {
  const { period, data } = useReporting()
  const [search, setSearch] = useState('')
  const [onlyThisPeriod, setOnlyThisPeriod] = useState(true)
  const rows = kpis.filter((kpi) => (!onlyThisPeriod || kpi[period]) && `${kpi.name} ${kpi.theme}`.toLowerCase().includes(search.toLowerCase()))
  return (
      <div className="row dashboard">
        <div className="analysis-body">
          <div className="col-12">
            <div className="search-bar">
              <input id="search" type="search" placeholder="Search indicators" value={search} onChange={(event) => setSearch(event.target.value)} />
            </div>
            <label className="dx-toggle">
              <input type="checkbox" checked={onlyThisPeriod} onChange={() => setOnlyThisPeriod(!onlyThisPeriod)} /> Only show indicators collected {data.label.toLowerCase()}
            </label>
            <div className="data-sets-table-wrapper dx-indicators">
              <table>
                <thead>
                  <tr>
                    <th>Indicator</th>
                    {frequencyColumns.map(([item, label]) => (
                      <th key={item} className={item === period ? 'dx-current' : undefined}>
                        {label}
                      </th>
                    ))}
                    <th className="dx-value">Latest</th>
                    <th>Applies to</th>
                  </tr>
                </thead>
                <tbody>
                  {kpiThemes.map((theme) => {
                    const themeRows = rows.filter((kpi) => kpi.theme === theme)
                    if (themeRows.length === 0) return null
                    return [
                      <tr key={theme} className="dx-theme">
                        <td colSpan={6}>
                          {theme} <small>{themeRows.length}</small>
                        </td>
                      </tr>,
                      ...themeRows.map((kpi) => {
                        const off = kpi[period] ? '' : ' disabled'
                        return (
                          <tr key={kpi.id}>
                            <td className={`name${off}`}>
                              {kpi.name}
                              {kpi.flag && <span className="dx-flag">{kpi.flag === 'new' ? 'New' : 'Widened scope'}</span>}
                              {kpi.supporting && <span className="dx-flag dx-flag-quiet">Supporting data</span>}
                            </td>
                            {frequencyColumns.map(([item]) => (
                              <td key={item} className={`dx-tick${item === period ? ' dx-current' : ''}`}>
                                {kpi[item] ? <i className="fas fa-check" aria-label="Yes" /> : <span aria-label="No">–</span>}
                              </td>
                            ))}
                            <td className={`name dx-value${off}`}>{latestValue(kpi, period) ?? '–'}</td>
                            <td className={`name${off}`}>{englandOnlyThemes.includes(kpi.theme) ? 'England' : 'All nations'}</td>
                          </tr>
                        )
                      }),
                    ]
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
  )
}

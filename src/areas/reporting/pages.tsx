import { Hotel } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { Link, Navigate, useLocation, useOutletContext, useSearchParams } from 'react-router'
import { englandOnlyThemes, kpis, kpiThemes, type Frequency } from '../../fixtures/kpis'
import { latestValue, peerGroupName, peersInGroup, reportingData, type ReportChart, type SummaryTile, type TrendData } from '../../fixtures/reporting'
import { periods, reportingPages, useReporting } from './period'
import { PeerBarChart, StackedChart, StripChart, TrendChart } from './charts'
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

function SmallChartTile({ data }: { data: TrendData }) {
  return (
    <div className="tile tile-height-3">
      <div className="small-chart-tile info-icon-tile icon-hover">
        <div className="icons-hover-wrapper">
          <div className="icons-hover-wrapper-inner bottom">
            <i className="far fa-edit" />
          </div>
        </div>
        <TrendChart data={data} />
      </div>
    </div>
  )
}

// ---- Annual summary ----------------------------------------------------------------------

const quartileNames = ['first', 'second', 'third', 'fourth']

function IconInfoTile({ tile }: { tile: SummaryTile }) {
  return (
    <Tag is="icon-info-tile">
      <div className="tile tile-height-2">
        <div className="info-tile info-icon-tile icon-hover">
          <div className="icons-hover-wrapper">
            <div className="icons-hover-wrapper-inner bottom">
              <i className="far fa-edit" />
            </div>
          </div>
          <Tag is="small-icon-info-tile">
            {tile.rank === null ? (
              <>
                <div className="ranking no-data" />
                <div className="body">
                  <div className="title">{tile.title}</div>
                  <div className="no-data">No data available. Your organisation has not provided data for this measure</div>
                </div>
              </>
            ) : (
              <>
                <div className={`ranking rank-${tile.rank}`}>
                  <div className="ranking-number">
                    {/* The live stylesheet draws the number. */}
                    <span className="ranking-value" />
                    <i className="fas fa-exclamation" />
                  </div>
                  <div className="ranking-hover">
                    <div className="ranking-explanation">
                      <span>
                        {tile.rank} - This means you are in the {quartileNames[tile.rank - 1]} quartile for this measure
                      </span>
                      {tile.quartiles!.map((boundary, index) => (
                        <span key={index}>
                          Quartile {index + 1} is {boundary}
                        </span>
                      ))}
                    </div>
                    <div className="arrow-down" />
                  </div>
                </div>
                <div className="body">
                  <div className="title">{tile.title}</div>
                  <div className="icon-tile-content">
                    <div className="value">
                      <i className={tile.icon} />
                      <span className="number">{tile.value}</span>
                      <span className="descriptor">{tile.descriptor}</span>
                    </div>
                    <div className="difference">
                      <div>
                        <i className={`fas fa-sort-${tile.direction}`} />
                        <span className="difference-value">
                          {tile.direction === 'up' ? 'Up' : 'Down'} from {tile.previous}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}
          </Tag>
        </div>
      </div>
    </Tag>
  )
}

export function SummaryPage() {
  const { period, data } = useReporting()
  return (
    <Tag is="annual-summary-dashboard">
      <div id="annual-summary-dashboard" className="container-fluid dashboard">
        <PageHead
          title={data.summaryTitle}
          subTitle="Your headline indicators compared with your peer group."
          actions={
            <>
              <button type="button">Download</button>
              <ManageDropdown noun="dashboard" />
            </>
          }
        />
        <div id="annual-repairs-dashboard-body" className="dashboard-body">
          <div id="dashboard-export-wrapper">
            {data.summary.map((tiles, index) => (
              <div key={`${period}-${index}`} className="col-lg-6">
                <div className={`dashboard-contents ${index === 0 ? 'col-left' : 'col-right'}`}>
                  <div className="tiles-container">
                    {tiles.map((tile) => (
                      <IconInfoTile key={tile.title} tile={tile} />
                    ))}
                  </div>
                </div>
              </div>
            ))}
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

export function BespokePage() {
  const { period, data } = useReporting()
  return (
    <Tag is="bespoke-dashboard">
      <div id="bespoke-dashboard" className="container-fluid dashboard">
        <PageHead
          title="Bespoke dashboard"
          subTitle="The charts you have chosen, shown over time."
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
                    {tiles.map((tile) => (
                      <Tag key={tile.title} is="small-chart-tile">
                        <SmallChartTile data={tile} />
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

export function AnalysePage() {
  const { period, data } = useReporting()
  return (
    <div className="container-fluid">
      <PageHead title="Analyse" subTitle="Edit the performance indicators, data sections and chart type to see your data change." />
      <div className="row dashboard">
        <div className="analysis-body">
          <div className="col-12">
            <div className="chart icon-hover">
              <div className="icons-hover-wrapper icon-hover-left">
                <div className="icons-hover-wrapper-inner top">
                  <i className="far fa-question-circle" />
                  <i className="far fa-edit" />
                </div>
              </div>
              <StripChart key={period} data={data.analyse} />
            </div>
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

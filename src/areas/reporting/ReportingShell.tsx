import { ArrowLeftRight, ChartScatter, Database, FileChartColumn, LayoutDashboard, LayoutGrid, LogOut, PanelLeftClose, PanelLeftOpen, ChartNoAxesCombined, type LucideIcon } from 'lucide-react'
import { useState } from 'react'
import { Link, Navigate, Outlet, useLocation, useParams } from 'react-router'
import { useAreaStyles } from '../../app/useAreaStyles'
import { organisationCount, reportingOrganisation, reportingOrganisations, reportingUser } from '../../fixtures/reporting'
import { isPeriod, reportingPages, useReporting } from './period'
import '@fontsource/dm-sans/400.css'
import '@fontsource/dm-sans/500.css'
import '@fontsource/dm-sans/600.css'
import './proposed.css'
import { DateRangePanel, PeerSelectionPanel } from './SidePanels'
import { Tag } from './Tag'

/** The live site's one global stylesheet (Bootstrap 4 plus its own rules). */
const STYLES = ['/live/reporting/reporting.css'] as const

type Menu = 'organisation' | 'account' | null
export type Panel = 'date' | 'peer' | null
export type ShellContext = { openPanel: (panel: Panel) => void }

const COLLAPSED_KEY = 'dx-reporting-nav-collapsed'

const pageIcons: Record<(typeof reportingPages)[number][0], LucideIcon> = {
  summary: LayoutDashboard,
  vfm: ChartScatter,
  bespoke: LayoutGrid,
  report: FileChartColumn,
  analyse: ChartNoAxesCombined,
  datasets: Database,
}

/**
 * The reporting.housemark.co.uk page frame, with the navigation proposed in PU-555: a vertical
 * nav in the style of the Housemark Hub (Rachel, 17 December 2026) replaces the live top bar and
 * sidebar. It is one flat list of pages; Quarterly / Annual is a filter under each page title
 * (see PeriodFilter in pages.tsx). Only the nav takes the Hub style; the page content keeps the
 * live look.
 */
export function ReportingShell() {
  const ready = useAreaStyles(STYLES)
  const [menu, setMenu] = useState<Menu>(null)
  const [panel, setPanel] = useState<Panel>(null)
  const [organisation, setOrganisation] = useState(reportingOrganisation)
  const [search, setSearch] = useState('')
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem(COLLAPSED_KEY) === 'true')
  const { pathname } = useLocation()
  const params = useParams()
  const { period } = useReporting()
  const [seenPath, setSeenPath] = useState(pathname)
  if (seenPath !== pathname) {
    // Following a link closes whatever was open, as on the live site.
    setSeenPath(pathname)
    setMenu(null)
    setPanel(null)
  }
  if (!isPeriod(params.period)) return <Navigate to="/reporting/quarterly/summary" replace />
  if (!ready) return null

  const toggle = (next: Menu) => {
    setPanel(null)
    setMenu(menu === next ? null : next)
  }
  const togglePanel = (next: Panel) => {
    setMenu(null)
    setPanel(panel === next ? null : next)
  }
  const context: ShellContext = { openPanel: togglePanel }
  const page = pathname.split('/')[3] ?? 'summary'
  const matches = reportingOrganisations.filter((name) => name.toLowerCase().includes(search.toLowerCase()))

  const setRail = (next: boolean) => {
    setCollapsed(next)
    localStorage.setItem(COLLAPSED_KEY, String(next))
  }

  return (
    <Tag is="app-root">
      <div className="dx-shell">
        <nav className="dx-side" aria-label="Reporting" data-collapsed={collapsed || undefined}>
          <div className="dx-side__head">
            <Link className="dx-side__logo" to="/portal">
              <img src="/live/reporting/HouseMark-logo.png" alt="Housemark: back to the portal" />
              {!collapsed && <span>Reporting</span>}
            </Link>
            <button type="button" className="dx-side__toggle" aria-label={collapsed ? 'Expand navigation' : 'Collapse navigation'} onClick={() => setRail(!collapsed)}>
              {collapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
            </button>
          </div>
          <hr className="dx-side__rule" />
          <div className="dx-side__menu">
            {reportingPages.map(([path, label]) => {
              const PageIcon = pageIcons[path]
              // VFM quadrant only has annual data, so its link always goes to Annual.
              const to = path === 'vfm' ? '/reporting/annual/vfm' : `/reporting/${period}/${path}`
              return (
                <Link key={path} className="dx-side__item" to={to} title={label} aria-current={path === page ? 'page' : undefined}>
                  <PageIcon size={16} />
                  <span className={collapsed ? 'dx-hidden' : 'dx-side__label'}>{label}</span>
                </Link>
              )
            })}
          </div>
          <hr className="dx-side__rule" />
          {/* The account block is the control: the person opens My account, the swap button changes organisation. */}
          <div className="dx-side__footer">
            <button type="button" className="dx-side__account" title="My account" aria-expanded={menu === 'account'} onClick={() => toggle('account')}>
              <span className="dx-side__avatar" aria-hidden="true">
                {reportingUser.initials}
              </span>
              {collapsed ? (
                <span className="dx-hidden">My account</span>
              ) : (
                <span className="dx-side__user">
                  <span>{reportingUser.name}</span>
                  <strong>{organisation}</strong>
                  <small>{reportingUser.role}</small>
                </span>
              )}
            </button>
            {!collapsed && (
              <button
                type="button"
                className="dx-side__toggle"
                title={`Change organisation (${organisationCount} available)`}
                aria-label={`Change organisation, ${organisationCount} available`}
                aria-expanded={menu === 'organisation'}
                onClick={() => toggle('organisation')}
              >
                <ArrowLeftRight size={16} />
              </button>
            )}
          </div>
          <div className="dx-side__signout">
            <Link className="dx-side__item" to="/portal" title="Sign out">
              <LogOut size={16} />
              <span className={collapsed ? 'dx-hidden' : 'dx-side__label'}>Sign out</span>
            </Link>
          </div>
        </nav>
        <div className="dx-main">
          {/* The two full-width menus keep the live markup and styles; they now open over the page column. */}
          <div className="navigation-header dx-menus">
            <ul className="navbar-list">
              <li id="organisation-selection-item" className={`dropdown-full-width-content${menu === 'organisation' ? ' active' : ''}`}>
              <Tag is="organisation-selection">
                {menu === 'organisation' && (
                  <div className="navigation-menu">
                    <i className="hm-icon-close top-x" onClick={() => setMenu(null)} />
                    <div className="organisation-selection navigation-selection">
                      <div className="select-search">
                        <h1>Select Organisation</h1>
                        <input className="search-box rounded-borders" type="search" placeholder="Search organisations" value={search} onChange={(event) => setSearch(event.target.value)} />
                      </div>
                      <div className="client-list">
                        {matches.map((name) => (
                          <div
                            key={name}
                            className={`client-item${name === organisation ? ' selected' : ''}`}
                            onClick={() => {
                              setOrganisation(name)
                              setMenu(null)
                            }}
                          >
                            {name}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </Tag>
            </li>
              <li id="my-account-item" className={`dropdown-full-width-content${menu === 'account' ? ' active' : ''}`}>
              {menu === 'account' && (
                <div className="navigation-menu">
                  <Tag is="my-account">
                    <div id="my-account">
                      <div className="container-fluid">
                        <div className="row">
                          <div className="col-lg-12">
                            <span className="hm-icon-close top-x" onClick={() => setMenu(null)} />
                            <div className="header">
                              <div className="top-row">
                                <h1>My Account</h1>
                                <Link className="logout" to="/portal" style={{ color: 'inherit' }}>
                                  Logout
                                  <i className="hm-icon-signout" />
                                </Link>
                              </div>
                              <div className="header-buttons">
                                <button type="button">
                                  <i className="hm-icon-org-type" />
                                  {organisation}
                                </button>
                              </div>
                              <ul className="nav nav-tabs">
                                {['Saved peer groups', 'Saved dashboard layouts', 'Saved report layouts', 'Admin'].map((tab, index) => (
                                  <li key={tab} className={`nav-item${index === 0 ? ' active' : ''}`}>
                                    <span className="nav-link">{tab}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div id="my-account-body" className="container-fluid" />
                    </div>
                  </Tag>
                </div>
              )}
            </li>
            </ul>
          </div>
          <div id="app-content">
            <div className="router-outlet">
              <DateRangePanel open={panel === 'date'} onClose={() => setPanel(null)} />
              <PeerSelectionPanel open={panel === 'peer'} onClose={() => setPanel(null)} />
              <Outlet context={context} />
            </div>
          </div>
        </div>
      </div>
    </Tag>
  )
}

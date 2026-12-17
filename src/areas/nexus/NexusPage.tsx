import type { ReactNode } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { currentUser, organisations, yearLabel, years } from '../../fixtures/nexus'
import { nexusBase, useNexusContext } from './paths'

export type Crumb = { label: string; to?: string }

type Props = {
  /** Trail after "Home". Empty on the main menu. */
  crumbs?: Crumb[]
  /** Where the Back button goes, relative to the organisation and year. Absent hides it. */
  backTo?: string
  /** The Admin screens leave the organisation band out. */
  organisationBand?: boolean
  children: ReactNode
}

/** User line, organisation band and breadcrumb bar: the parts every Nexus screen repeats. */
export function NexusPage({ crumbs = [], backTo, organisationBand = true, children }: Props) {
  const { organisation, year, base } = useNexusContext()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const rest = pathname.slice(base.length)

  return (
    <>
      <div className="container-fluid user-info">
        <img alt="" style={{ width: 20, height: 1, opacity: 0 }} />
        <span className="displayName">
          {currentUser.name}, {currentUser.organisation}
        </span>
        <span className="label label-danger" id="logoutBtn" role="button" onClick={() => navigate('/')}>
          <i className="fa fa-sign-out" /> Logout
        </span>
      </div>

      {organisationBand && (
        <div className="container-fluid" id="orgInfo">
          <div className="container">
            <div className="row">
              <div className="col-sm-6">
                <h1>{organisation.name}</h1>
                <h3>{yearLabel(year)}</h3>
              </div>
              <div className="col-sm-6">
                <div id="switcher">
                  <select
                    aria-label="Organisation"
                    value={organisation.id}
                    onChange={(event) => navigate(nexusBase(event.target.value, year) + rest)}
                  >
                    {organisations.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name}
                      </option>
                    ))}
                  </select>
                  <select
                    aria-label="Year"
                    value={year}
                    onChange={(event) => navigate(nexusBase(organisation.id, Number(event.target.value)) + rest)}
                  >
                    {years.map((item) => (
                      <option key={item} value={item}>
                        {yearLabel(item)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="container-fluid" id="breadcrumb">
        <div className="container">
          <div className="row">
            <div className="col-xs-12">
              {backTo !== undefined && (
                <button type="button" className="btn btn-default" id="backBtn" onClick={() => navigate(base + backTo)}>
                  <i className="fa fa-arrow-left" /> Back
                </button>
              )}
              <span className="urh">You Are Here:</span>
              <ol className="breadcrumb">
                {crumbs.length === 0 ? (
                  <li className="active">Home</li>
                ) : (
                  <li>
                    <Link to={base}>Home</Link>
                  </li>
                )}
                {crumbs.map((crumb, index) =>
                  index === crumbs.length - 1 || crumb.to === undefined ? (
                    <li key={crumb.label} className={index === crumbs.length - 1 ? 'active' : undefined}>
                      {crumb.label}
                    </li>
                  ) : (
                    <li key={crumb.label}>
                      <Link to={base + crumb.to}>{crumb.label}</Link>
                    </li>
                  ),
                )}
              </ol>
            </div>
          </div>
        </div>
      </div>

      {children}
    </>
  )
}

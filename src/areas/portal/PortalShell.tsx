import { useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router'
import { useAreaStyles } from '../../app/useAreaStyles'
import { portalPages } from './portalPages'

/** Same order as the live site: Bootstrap 4 alpha 5, then the site's own sheet. */
const STYLES = ['/live/portal/bootstrap-4.0.0-alpha.5.min.css', '/live/portal/portal.css'] as const

const HELPLINE = 'Helpline: 024 7647 2707'
const EMAIL = 'data@housemark.co.uk'

/** The data.housemark.co.uk shell. Markup mirrors the live page so the live CSS applies unchanged. */
export function PortalShell() {
  const ready = useAreaStyles(STYLES)
  const [menuOpen, setMenuOpen] = useState(false)
  const { pathname } = useLocation()
  const current = portalPages.find((page) => `/portal${page.path}` === pathname.replace(/\/$/, '')) ?? portalPages[0]

  if (!ready) return null

  const menuLinks = portalPages.map((page) => (
    <NavLink
      key={page.path}
      to={`/portal${page.path}`}
      end
      className={({ isActive }) => `list-group-item${isActive ? ' active' : ''}`}
      onClick={() => setMenuOpen(false)}
    >
      {page.menuLabel}
    </NavLink>
  ))

  return (
    <>
      <div id="loginUserInfo">
        <span>Hello Alex Morgan, Northfield Homes</span>
        <NavLink to="/" className="btn btn-secondary" aria-label="Log out">
          <i className="fa fa-sign-out" />
        </NavLink>
      </div>
      <div className="container-fluid" id="innerBody">
        <div className="row" id="header">
          <div className="col-xs-12">
            <header>
              {/* Live links to housemark.co.uk. Here every logo goes back to the portal (Rachel, 17 December 2026). */}
              <Link to="/portal">
                <img id="logo" className="pull-xs-left" src="/live/portal/housemark-logo.png" alt="Housemark: back to the portal" />
              </Link>
              <hr className="hidden-lg-up" style={{ width: '60%' }} />
              <h2 id="subTitle">
                Data
                <button
                  className="navbar-toggler hidden-lg-up btn btn-primary"
                  type="button"
                  aria-label="Menu"
                  aria-expanded={menuOpen}
                  onClick={() => setMenuOpen((open) => !open)}
                >
                  <i className="fa fa-bars" />
                </button>
              </h2>
            </header>
          </div>
        </div>
        <div className="row">
          <nav className="navbar">
            <div className={`collapse navbar-toggleable-md${menuOpen ? ' in' : ''}`} id="mainNav">
              <div className="nav navbar-nav">
                <NavLink className="nav-item nav-link active" to="/portal">
                  Data
                </NavLink>
                <a className="nav-item nav-link" href="https://members.housemark.co.uk/">
                  Knowledge Base
                </a>
                <div className="hidden-lg-up">
                  <div className="list-group" id="mobSubMenu">
                    <a className="list-group-item" href="tel:02476472707">
                      <i className="fa fa-phone" /> {HELPLINE}
                    </a>
                    {menuLinks}
                  </div>
                </div>
              </div>
            </div>
          </nav>
        </div>
        <div className="row" id="mainBody">
          <div className="col-lg-3 hidden-md-down">
            <div className="card">
              <div className="card-header">Menu</div>
              <div className="card-block" id="subMenuContainer">
                <div className="list-group" id="subMenu">
                  {menuLinks}
                </div>
              </div>
            </div>
          </div>
          <div className="col-lg-9">
            <div className="card">
              <div className="card-header">
                {current.cardTitle}
                <span className="tag tag-info pull-right hidden-sm-down help">{HELPLINE}</span>
                <a className="tag tag-info pull-right hidden-sm-down help" href={`mailto:${EMAIL}`}>
                  {EMAIL}
                </a>
              </div>
              <div className="card-block">
                <div className="row">
                  <Outlet />
                </div>
              </div>
            </div>
          </div>
        </div>
        <div id="footer">
          <div id="footerRight">
            <nav className="navbar">
              <div className="nav navbar-nav">
                <a className="hidden-md-up nav-item nav-link" href="tel:02476472707">
                  <i className="fa fa-phone" /> {HELPLINE}
                </a>
                <NavLink className="nav-item nav-link" to="/portal">
                  Data
                </NavLink>
                <a className="nav-item nav-link" href="https://members.housemark.co.uk/">
                  Knowledge Base
                </a>
                <a className="nav-item nav-link" href="https://www.housemark.co.uk/contact-us/">
                  Contact
                </a>
              </div>
            </nav>
            <div className="clearfix" />
            <div id="footerSocial">
              <a href="https://twitter.com/HouseMarkLTD" aria-label="Twitter">
                <i className="fa fa-twitter-square" />
              </a>
              <a href="https://uk.linkedin.com/company/housemark" aria-label="LinkedIn">
                <i className="fa fa-linkedin-square" />
              </a>
            </div>
          </div>
          <div id="footerLeft">
            <a href="https://www.housemark.co.uk/">
              <img src="/live/portal/housemark-logo-footer.png" alt="" />
            </a>
            <span>© 2026 HouseMark</span>
          </div>
        </div>
      </div>
    </>
  )
}

import { Link, Outlet } from 'react-router'
import { useAreaStyles } from '../../app/useAreaStyles'

/** The live site's single bundle: Bootstrap 3.3.7 followed by its own rules. */
const STYLES = ['/live/nexus/nexus.css'] as const

/** The nexus.housemark.co.uk page frame. Markup mirrors the live page so the live CSS applies unchanged. */
export function NexusShell() {
  const ready = useAreaStyles(STYLES)
  if (!ready) return null

  return (
    <>
      <div className="container-fluid" id="header">
        <div className="container">
          <div className="row">
            <div className="col-xs-12">
              {/* Not a link on the live site. Here every logo goes back to the portal (Rachel, 17 December 2026). */}
              <Link to="/portal">
                <img id="logo" src="/live/nexus/housemark-logo-white.png" alt="Housemark: back to the portal" />
              </Link>
              <p>
                <i className="fa fa-phone" /> 024 7647 2707 <i className="fa fa-envelope" />{' '}
                <a target="_blank" rel="noreferrer" href="mailto:data@housemark.co.uk">
                  data@housemark.co.uk
                </a>
              </p>
            </div>
          </div>
        </div>
      </div>
      <main>
        <Outlet />
      </main>
    </>
  )
}

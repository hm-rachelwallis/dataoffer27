import { Link, NavLink, Outlet } from 'react-router'
import { areas } from './routes'
import './AppShell.css'

/** Temporary shell. Replaced by the live platform's header and navigation after the inventory. */
export function AppShell() {
  return (
    <div className="shell">
      <header className="shell__header">
        <Link to="/" className="shell__brand">
          Data offer 27
        </Link>
        <nav className="shell__nav" aria-label="Main">
          {areas.map((area) => (
            <NavLink key={area.path} to={area.path} className="shell__link">
              {area.label}
            </NavLink>
          ))}
        </nav>
      </header>
      <main className="shell__main">
        <Outlet />
      </main>
    </div>
  )
}

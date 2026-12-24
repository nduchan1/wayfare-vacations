import { useEffect } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router'
import { homePath, useAuth } from '../auth/context'
import { BrandIcon } from './Icons'

const YEAR = new Date().getFullYear()

const LINKS = {
  guest: [
    ['/login', 'Login'],
    ['/register', 'Register'],
  ],
  user: [
    ['/vacations', 'Vacations'],
    ['/recommendation', 'AI Recommendation'],
    ['/ask', 'Ask'],
  ],
  admin: [
    ['/admin', 'Manage vacations'],
    ['/admin/vacations/new', 'Add vacation'],
    ['/admin/report', 'Report'],
    ['/recommendation', 'AI Recommendation'],
    ['/ask', 'Ask'],
  ],
}

export function Layout() {
  const { user, signOut } = useAuth()
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <>
      <header className="site-header">
        <div className="site-header__inner">
          <Link to={homePath(user)} className="brand">
            <BrandIcon />
            Wayfare
          </Link>
          <nav className="nav" aria-label="Main">
            {[...LINKS[user?.role ?? 'guest'], ['/about', 'About']].map(([to, label]) => (
              <NavLink key={to} to={to} end>
                {label}
              </NavLink>
            ))}
          </nav>
          {user && (
            <div className="account">
              <span className="account__name">
                {user.firstName} {user.lastName}
              </span>
              <button type="button" className="button button--ghost button--small" onClick={signOut}>
                Log out
              </button>
            </div>
          )}
        </div>
      </header>
      <main className="page">
        <Outlet />
      </main>
      <footer className="site-footer">© {YEAR} Nitai Duchan</footer>
    </>
  )
}

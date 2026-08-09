import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { Menu, X, Lock, FlaskConical, Compass } from 'lucide-react'
import { CLASSES, TOTAL_CLASSES } from '../data/classes'
import { useStudentProgress } from '../state/progress'

function Brand() {
  return (
    <Link to="/" className="brand" aria-label="IT Security Basics home">
      <span className="brand__mark" aria-hidden>
        <FlaskConical size={16} strokeWidth={1.5} />
      </span>
      <span className="brand__text">
        <strong>IT Security Basics</strong>
        <span className="brand__sub">Playground</span>
      </span>
    </Link>
  )
}

function PrimaryNav() {
  return (
    <nav className="topnav__primary" aria-label="Primary">
      <NavLink to="/" end className={({ isActive }) => `topnav__link${isActive ? ' is-active' : ''}`}>
        Home
      </NavLink>
      <NavLink to="/classes" className={({ isActive }) => `topnav__link${isActive ? ' is-active' : ''}`}>
        Classes
      </NavLink>
      <NavLink to="/about" className={({ isActive }) => `topnav__link${isActive ? ' is-active' : ''}`}>
        About
      </NavLink>
    </nav>
  )
}

function ClassDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const location = useLocation()

  useEffect(() => {
    onClose()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname])

  return (
    <>
      <div className={`scrim${open ? ' is-open' : ''}`} onClick={onClose} aria-hidden />
      <aside
        className={`drawer${open ? ' is-open' : ''}`}
        aria-label="Classes"
        aria-hidden={!open}
        role="dialog"
      >
        <div className="drawer__head">
          <span className="text-label muted">Classes</span>
          <button className="iconbtn" onClick={onClose} aria-label="Close classes menu">
            <X size={18} strokeWidth={1.5} />
          </button>
        </div>
        <ol className="drawer__list">
          {CLASSES.map((c) => (
            <li key={c.id}>
              {c.status === 'available' ? (
                <Link to={`/class/${c.id}`} className="drawer__item" aria-current={location.pathname === `/class/${c.id}` ? 'page' : undefined}>
                  <DrawerItem c={c} current={location.pathname === `/class/${c.id}`} locked={false} />
                </Link>
              ) : (
                <span className="drawer__item drawer__item--locked" aria-disabled="true">
                  <DrawerItem c={c} current={false} locked />
                </span>
              )}
            </li>
          ))}
        </ol>
        <div className="drawer__foot">
          <span className="text-mono faint">{TOTAL_CLASSES} classes · NovaTech</span>
        </div>
      </aside>
    </>
  )
}

function DrawerItem({ c, current, locked }: { c: (typeof CLASSES)[number]; current: boolean; locked: boolean }) {
  return (
    <>
      <span className={`drawer__num${current ? ' is-current' : ''}`}>{String(c.id).padStart(2, '0')}</span>
      <span className="drawer__text">
        <span className="drawer__title">{c.title}</span>
        <span className="drawer__topic muted">{c.topic}</span>
      </span>
      {locked ? (
        <Lock size={16} strokeWidth={1.5} aria-hidden className="drawer__lock" />
      ) : (
        <span className="tag">{current ? 'Open' : 'Open'}</span>
      )}
    </>
  )
}

export function AppShell() {
  const [menuOpen, setMenuOpen] = useState(false)
  const { progress } = useStudentProgress()

  return (
    <div className="shell">
      <header className="shell__header">
        <div className="container row-between">
          <div className="row">
            <button
              type="button"
              className="iconbtn iconbtn--menu"
              onClick={() => setMenuOpen(true)}
              aria-label="Open classes"
              aria-expanded={menuOpen}
            >
              <Menu size={18} strokeWidth={1.5} />
            </button>
            <Brand />
          </div>
          <PrimaryNav />
          <NavLink to="/classes" className="topnav__progress" aria-label="Class progress">
            <span className="topnav__progress-icon">
              <Compass size={16} strokeWidth={1.5} aria-hidden />
            </span>
            <span className="topnav__progress-text">
              <span className="text-mono">
                {progress.completedLabs.length} of {TOTAL_CLASSES} complete
              </span>
            </span>
          </NavLink>
        </div>
      </header>

      <ClassDrawer open={menuOpen} onClose={() => setMenuOpen(false)} />

      <main className="shell__main">
        <Outlet />
      </main>

      <footer className="shell__footer">
        <div className="container row-between">
          <span className="muted" style={{ fontSize: 13 }}>
            IT Security Basics Playground
          </span>
          <span className="muted" style={{ fontSize: 13 }}>
            Educational simulation · NovaTech (fictional)
          </span>
        </div>
      </footer>
    </div>
  )
}
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { Menu, X, Lock, FlaskConical, Compass, Moon, Sun } from 'lucide-react'
import { CLASSES, TOTAL_CLASSES } from '../data/classes'
import { useStudentProgress } from '../state/progress'
import { usePreferences } from '../state/preferences'
import { ACCENTS } from '../data/accents'
import { useI18n, LANGS } from '../i18n'

function AccentBar({ compact }: { compact?: boolean }) {
  const { accent, setAccent } = usePreferences()
  const { t } = useI18n()
  return (
    <div className={`accentbar${compact ? ' accentbar--compact' : ''}`} role="group" aria-label={t('app.accentLabel')}>
      <span className="text-label faint" title={t('app.accentTitle')}>
        {t('app.accentLabel')}
      </span>
      <div className="accentbar__swatches">
        {ACCENTS.map((a) => {
          const active = accent === a.id
          return (
            <button
              key={a.id}
              type="button"
              className={`accentbar__swatch${active ? ' is-active' : ''}`}
              onClick={() => setAccent(a.id)}
              aria-label={t('app.accentAria', { name: a.id })}
              aria-pressed={active}
              title={a.id}
            >
              <span className="accentbar__dot" style={{ background: a.color }} aria-hidden />
            </button>
          )
        })}
      </div>
    </div>
  )
}

function Brand() {
  const { t } = useI18n()
  return (
    <Link to="/" className="brand" aria-label="IT Security Basics home">
      <span className="brand__mark" aria-hidden>
        <FlaskConical size={16} strokeWidth={1.5} />
      </span>
      <span className="brand__text">
        <strong>IT Security Basics</strong>
        <span className="brand__sub">{t('app.brandSub')}</span>
      </span>
    </Link>
  )
}

function PrimaryNav() {
  const { t } = useI18n()
  return (
    <nav className="topnav__primary" aria-label="Primary">
      <NavLink to="/" end className={({ isActive }) => `topnav__link${isActive ? ' is-active' : ''}`}>
        {t('app.nav.home')}
      </NavLink>
      <NavLink to="/classes" className={({ isActive }) => `topnav__link${isActive ? ' is-active' : ''}`}>
        {t('app.nav.classes')}
      </NavLink>
      <NavLink to="/about" className={({ isActive }) => `topnav__link${isActive ? ' is-active' : ''}`}>
        {t('app.nav.about')}
      </NavLink>
    </nav>
  )
}

function ThemeToggle() {
  const { theme, toggleTheme } = usePreferences()
  const { t } = useI18n()
  const isDark = theme === 'dark'
  return (
    <button
      type="button"
      className="iconbtn"
      onClick={toggleTheme}
      aria-label={t('app.themeToggle', { mode: isDark ? 'light' : 'dark' })}
      title={t('app.themeToggle', { mode: isDark ? 'light' : 'dark' })}
    >
      {isDark ? <Moon size={16} strokeWidth={1.5} /> : <Sun size={16} strokeWidth={1.5} />}
    </button>
  )
}

function FontControls() {
  const { fontStep, setFontStep, fontScale } = usePreferences()
  const { t } = useI18n()
  const steps = ['A-', 'A', 'A+', 'A++']
  const idx = fontStep
  return (
    <div className="fontctl" role="group" aria-label={t('app.fontStep', { label: `${fontScale}×` })}>
      <button
        type="button"
        className="iconbtn fontctl__btn"
        onClick={() => setFontStep(Math.max(0, idx - 1))}
        disabled={idx === 0}
        aria-label={t('app.fontSmaller')}
        title={t('app.fontSmaller')}
      >
        <span className="fontctl__label fontctl__label--small">A-</span>
      </button>
      <span className="fontctl__state text-mono" aria-hidden>
        {steps[idx]}
      </span>
      <button
        type="button"
        className="iconbtn fontctl__btn"
        onClick={() => setFontStep(Math.min(steps.length - 1, idx + 1))}
        disabled={idx === steps.length - 1}
        aria-label={t('app.fontBigger')}
        title={t('app.fontBigger')}
      >
        <span className="fontctl__label">A+</span>
      </button>
    </div>
  )
}

function LangSwitcher() {
  const { lang, setLang } = useI18n()
  return (
    <div className="langctl" role="group" aria-label="Language">
      {LANGS.map((l) => (
        <button
          key={l}
          type="button"
          className={`langctl__btn${lang === l ? ' is-active' : ''}`}
          onClick={() => setLang(l)}
          aria-pressed={lang === l}
        >
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  )
}

function ClassDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const location = useLocation()
  const { t } = useI18n()

  useEffect(() => {
    onClose()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname])

  return (
    <>
      <div className={`scrim${open ? ' is-open' : ''}`} onClick={onClose} aria-hidden />
      <aside
        className={`drawer${open ? ' is-open' : ''}`}
        aria-label={t('app.drawerTitle')}
        aria-hidden={!open}
        role="dialog"
      >
        <div className="drawer__head">
          <span className="text-label muted">{t('app.drawerTitle')}</span>
          <button className="iconbtn" onClick={onClose} aria-label={t('app.closeMenu')}>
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
          <span className="text-mono faint">{t('app.drawerFoot', { count: TOTAL_CLASSES })}</span>
        </div>
      </aside>
    </>
  )
}

function DrawerItem({ c, current, locked }: { c: (typeof CLASSES)[number]; current: boolean; locked: boolean }) {
  const { t } = useI18n()
  const title = t(`classMeta.c${c.id}.title`)
  const topic = t(`classMeta.c${c.id}.topic`)
  return (
    <>
      <span className={`drawer__num${current ? ' is-current' : ''}`}>{String(c.id).padStart(2, '0')}</span>
      <span className="drawer__text">
        <span className="drawer__title">{title}</span>
        <span className="drawer__topic muted">{topic}</span>
      </span>
      {locked ? (
        <Lock size={16} strokeWidth={1.5} aria-hidden className="drawer__lock" />
      ) : (
        <span className="tag">{current ? t('app.open') : t('app.open')}</span>
      )}
    </>
  )
}

export function AppShell() {
  const [menuOpen, setMenuOpen] = useState(false)
  const { progress } = useStudentProgress()
  const { t } = useI18n()

  return (
    <div className="shell">
      <header className="shell__header">
        <div className="container row-between">
          <div className="row">
            <button
              type="button"
              className="iconbtn iconbtn--menu"
              onClick={() => setMenuOpen(true)}
              aria-label={t('app.openMenu')}
              aria-expanded={menuOpen}
            >
              <Menu size={18} strokeWidth={1.5} />
            </button>
            <Brand />
          </div>
          <PrimaryNav />
          <div className="row">
            <NavLink to="/classes" className="topnav__progress" aria-label={t('app.progress', { done: progress.completedLabs.length, total: TOTAL_CLASSES })}>
              <span className="topnav__progress-icon">
                <Compass size={16} strokeWidth={1.5} aria-hidden />
              </span>
              <span className="topnav__progress-text">
                <span className="text-mono">
                  {t('app.progress', { done: progress.completedLabs.length, total: TOTAL_CLASSES })}
                </span>
              </span>
            </NavLink>
            <FontControls />
            <ThemeToggle />
            <LangSwitcher />
          </div>
        </div>
      </header>

      <ClassDrawer open={menuOpen} onClose={() => setMenuOpen(false)} />

      <main className="shell__main">
        <Outlet />
      </main>

      <footer className="shell__footer">
        <div className="container row-between footer-row">
          <span className="muted" style={{ fontSize: 13 }}>
            {t('app.footerName')}
          </span>
          <AccentBar compact />
          <span className="muted" style={{ fontSize: 13 }}>
            {t('app.footerSim')}
          </span>
        </div>
      </footer>
    </div>
  )
}
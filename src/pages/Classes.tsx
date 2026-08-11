import { Link, useParams, Navigate } from 'react-router-dom'
import { ArrowRight, Check, Lock } from 'lucide-react'
import { CLASSES, getClass } from '../data/classes'
import { Button } from '../design-system/Button'
import { useI18n } from '../i18n'

export function ClassesIndex() {
  const { t } = useI18n()
  return (
    <div className="page screen-enter">
      <div className="container stack-5">
        <header className="page-head">
          <p className="text-label muted">{t('pages.classes.eyebrow')}</p>
          <h1 className="text-section">{t('pages.classes.title')}</h1>
          <p className="muted">{t('pages.classes.subtitle')}</p>
        </header>

        <ol className="classlist">
          {CLASSES.map((c) => (
            <li key={c.id}>
              {c.status === 'available' ? (
                <Link to={`/class/${c.id}`} className="classrow">
                  <ClassRow c={c} locked={false} />
                </Link>
              ) : (
                <span className="classrow classrow--locked" aria-disabled="true">
                  <ClassRow c={c} locked />
                </span>
              )}
            </li>
          ))}
        </ol>
      </div>
    </div>
  )
}

function ClassRow({ c, locked }: { c: (typeof CLASSES)[number]; locked: boolean }) {
  const { t } = useI18n()
  const title = t(`classMeta.c${c.id}.title`)
  const topic = t(`classMeta.c${c.id}.topic`)
  const hint = t(`classMeta.c${c.id}.hint`)
  return (
    <>
      <span className="classrow__num">{String(c.id).padStart(2, '0')}</span>
      <span className="classrow__body">
        <span className="classrow__title">{title}</span>
        <span className="classrow__topic muted">{topic}</span>
        <span className="classrow__hint muted">{hint}</span>
      </span>
      {locked ? (
        <span className="classrow__status tag">
          <Lock size={11} strokeWidth={2} aria-hidden />
          {t('app.comingSoon')}
        </span>
      ) : (
        <span className="classrow__status tag tag--accent">
          <Check size={11} strokeWidth={2} aria-hidden />
          {t('app.available')}
        </span>
      )}
      {!locked && <ArrowRight size={18} strokeWidth={1.5} aria-hidden className="classrow__arrow" />}
    </>
  )
}

export function ClassOverview() {
  const { id } = useParams()
  const c = getClass(Number(id))
  const { t } = useI18n()

  if (!c) return <Navigate to="/classes" replace />

  const title = t(`classMeta.c${c.id}.title`)
  const topic = t(`classMeta.c${c.id}.topic`)
  const entryKey = `pages.classes.entry.c${c.id}`
  const entryLead = t(`${entryKey}.lead`)
  const hasEntry = entryLead !== `${entryKey}.lead`

  if (c.status === 'coming-soon') {
    return (
      <div className="page screen-enter">
        <div className="container">
          <div className="state-block">
            <span className="state-block__icon">
              <Lock size={18} strokeWidth={1.5} aria-hidden />
            </span>
            <p className="text-label muted">{t('pages.classes.classPrefix', { id: String(c.id).padStart(2, '0') })}</p>
            <h1 className="text-section">{title}</h1>
            <p className="muted" style={{ maxWidth: 480 }}>
              {t('pages.classes.building', { topic })}
            </p>
            <Link to="/classes">
              <Button variant="secondary">{t('pages.classes.backToClasses')}</Button>
            </Link>
          </div>
        </div>
      </div>
    )
  }

  if (hasEntry) {
    return (
      <div className="page screen-enter">
        <div className="container stack-6">
          <header className="page-head">
            <p className="text-label muted">{t(`${entryKey}.eyebrow`, { id: String(c.id).padStart(2, '0') })}</p>
            <h1 className="text-hero">{title}</h1>
            <p className="muted landing__lead">{entryLead}</p>
          </header>

          <div className="classlead">
            <div className="classlead__copy">
              <p className="muted">{t(`${entryKey}.p1`)}</p>
              <p className="muted">{t(`${entryKey}.p2`)}</p>
              <div className="row meta-row">
                <span className="tag tag--neutral" style={{ letterSpacing: '0.04em' }}>
                  {t(`${entryKey}.meta`)}
                </span>
                <span className="text-label muted">{t(`${entryKey}.simulated`)}</span>
              </div>
              <div className="row" style={{ marginTop: 'var(--space-5)' }}>
                <Link to={`/class/${c.id}/lab`}>
                  <Button>
                    {t('pages.classes.startLab')}
                    <ArrowRight size={16} strokeWidth={1.75} aria-hidden />
                  </Button>
                </Link>
              </div>
            </div>
<div className="classlead__sim panel panel--inset hologram-zone">
              <span className="text-label muted">NovaTech</span>
              <span className="text-mono accent-text" style={{ fontSize: 28, fontWeight: 600 }}>
                {t('steps.understand.weak')}
              </span>
              <span className="muted">{t('steps.understand.weakNote')}</span>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="page screen-enter">
      <div className="container stack-6">
        <header className="page-head">
          <p className="text-label muted">{t('pages.classes.classPrefix', { id: String(c.id).padStart(2, '0') })}</p>
          <h1 className="text-hero">{title}</h1>
          <p className="muted landing__lead">{t('pages.classes.overviewLead')}</p>
        </header>

        <div className="classlead">
          <div className="classlead__copy">
            <p className="muted">{t('pages.classes.overviewP1')}</p>
            <p className="muted">{t('pages.classes.overviewP2')}</p>
            <div className="row" style={{ marginTop: 'var(--space-5)' }}>
              <Link to={`/class/${c.id}/lab`}>
                <Button>
                  {t('pages.classes.startLab')}
                  <ArrowRight size={16} strokeWidth={1.75} aria-hidden />
                </Button>
              </Link>
            </div>
          </div>
          <div className="classlead__sim panel panel--inset">
            <span className="text-label muted">NovaTech</span>
            <span className="text-mono accent-text" style={{ fontSize: 28, fontWeight: 600 }}>
              {t('steps.understand.weak')}
            </span>
            <span className="muted">{t('steps.understand.weakNote')}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
import { Link, useParams, Navigate } from 'react-router-dom'
import { ArrowRight, Check, Lock } from 'lucide-react'
import { CLASSES, getClass } from '../data/classes'
import { Button } from '../design-system/Button'

export function ClassesIndex() {
  return (
    <div className="page screen-enter">
      <div className="container stack-5">
        <header className="page-head">
          <p className="text-label muted">Curriculum</p>
          <h1 className="text-section">Eight classes. One company.</h1>
          <p className="muted">All classes share a fictional company, NovaTech. It starts with security problems. It gets protected as you learn.</p>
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
  return (
    <>
      <span className="classrow__num">{String(c.id).padStart(2, '0')}</span>
      <span className="classrow__body">
        <span className="classrow__title">{c.title}</span>
        <span className="classrow__topic muted">{c.topic}</span>
        <span className="classrow__hint muted">{c.hint}</span>
      </span>
      {locked ? (
        <span className="classrow__status tag">
          <Lock size={11} strokeWidth={2} aria-hidden />
          Coming soon
        </span>
      ) : (
        <span className="classrow__status tag tag--accent">
          <Check size={11} strokeWidth={2} aria-hidden />
          Available
        </span>
      )}
      {!locked && <ArrowRight size={18} strokeWidth={1.5} aria-hidden className="classrow__arrow" />}
    </>
  )
}

export function ClassOverview() {
  const { id } = useParams()
  const c = getClass(Number(id))

  if (!c) return <Navigate to="/classes" replace />

  if (c.status === 'coming-soon') {
    return (
      <div className="page screen-enter">
        <div className="container">
          <div className="state-block">
            <span className="state-block__icon">
              <Lock size={18} strokeWidth={1.5} aria-hidden />
            </span>
            <p className="text-label muted">Class {String(c.id).padStart(2, '0')}</p>
            <h1 className="text-section">{c.title}</h1>
            <p className="muted" style={{ maxWidth: 480 }}>
              {c.topic}. This class is being built and will appear here later in the semester.
            </p>
            <Link to="/classes">
              <Button variant="secondary">Back to classes</Button>
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="page screen-enter">
      <div className="container stack-6">
        <header className="page-head">
          <p className="text-label muted">Class {String(c.id).padStart(2, '0')}</p>
          <h1 className="text-hero">{c.title}</h1>
          <p className="muted landing__lead">Security is not one tool. It is a system of people, technology, processes, and decisions.</p>
        </header>

        <div className="classlead">
          <div className="classlead__copy">
            <p className="muted">
              In this first lab you step into NovaTech, a small technology company with a weak
              security posture. Your job is to discover how an attacker could break in, run the
              attack yourself, then rebuild the defenses and stop it.
            </p>
            <p className="muted">
              You'll meet the threat model, the CIA triad, the Cyber Kill Chain, and the NIST
              Cybersecurity Framework by using them, not by reading about them.
            </p>
            <div className="row" style={{ marginTop: 'var(--space-5)' }}>
              <Link to="/class/1/lab">
                <Button>
                  Start Lab
                  <ArrowRight size={16} strokeWidth={1.75} aria-hidden />
                </Button>
              </Link>
            </div>
          </div>
          <div className="classlead__sim panel panel--inset">
            <span className="text-label muted">NovaTech</span>
            <span className="text-mono accent-text" style={{ fontSize: 28, fontWeight: 600 }}>
              Weak
            </span>
            <span className="muted">current security posture</span>
          </div>
        </div>
      </div>
    </div>
  )
}
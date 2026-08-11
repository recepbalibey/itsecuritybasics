import type { ReactNode } from 'react'

interface LabSectionProps {
  kicker: string
  title: string
  guidance?: string
  footer?: ReactNode
  children: ReactNode
}

/* Module scaffold for Class 2 , the same one-question-per-screen rhythm as
   the Class 1 StepFrame, tuned for the crypto lab modules. */
export function LabSection({ kicker, title, guidance, footer, children }: LabSectionProps) {
  return (
    <section className="c2-section" aria-labelledby="c2-section-title">
      <header className="c2-section__head">
        <span className="text-label muted">{kicker}</span>
        <h2 id="c2-section-title" className="text-section">
          {title}
        </h2>
        {guidance ? <p className="muted c2-section__guidance">{guidance}</p> : null}
      </header>
      <div className="c2-section__body">{children}</div>
      {footer ? <footer className="c2-section__foot">{footer}</footer> : null}
    </section>
  )
}

interface CalloutProps {
  label?: string
  children: ReactNode
  tone?: 'accent' | 'neutral'
}

export function Callout({ label, children, tone = 'accent' }: CalloutProps) {
  return (
    <div className={`c2-callout c2-callout--${tone}`} role="note">
      {label ? <span className="text-label">{label}</span> : null}
      <div className="stack-2">{children}</div>
    </div>
  )
}

export function RuleLine({ children }: { children: ReactNode }) {
  return (
    <div className="c2-rule-line">
      <span aria-hidden className="c2-rule-line__bar" />
      <span className="muted">{children}</span>
    </div>
  )
}
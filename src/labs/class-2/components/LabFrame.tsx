import type { ReactNode } from 'react'
import { Check } from 'lucide-react'
import { useI18n } from '../../../i18n'

interface LabFrameProps {
  kicker: string
  title: string
  guidance?: string
  completed?: boolean
  footer?: ReactNode
  children: ReactNode
}

export function LabFrame({ kicker, title, guidance, completed, footer, children }: LabFrameProps) {
  const { t } = useI18n()
  return (
    <section className="step" aria-labelledby="c2-step-title">
      <header className="step-head">
        <div className="row step-head__meta">
          <span className="text-label muted">{kicker}</span>
          {completed ? (
            <span className="tag tag--accent">
              <Check size={11} strokeWidth={2} aria-hidden />
              {t('c2.common.completed')}
            </span>
          ) : null}
        </div>
        <h2 id="c2-step-title" className="text-section">
          {title}
        </h2>
        {guidance ? <p className="muted step-head__guidance">{guidance}</p> : null}
      </header>
      <div className="step-body">{children}</div>
      {footer ? <footer className="step-foot">{footer}</footer> : null}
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
    <div className={`callout callout--${tone}`} role="note">
      {label ? <span className="text-label">{label}</span> : null}
      <div className="stack-2">{children}</div>
    </div>
  )
}

export function RuleLine({ children }: { children: ReactNode }) {
  return (
    <div className="rule-line">
      <span aria-hidden className="rule-line__bar" />
      <span className="muted">{children}</span>
    </div>
  )
}
import type { ReactNode } from 'react'
import { Swords, Shield } from 'lucide-react'
import { useI18n } from '../../../i18n'

export type Phase = 'attacker' | 'defender'

function PhaseBadge({ phase }: { phase: Phase }) {
  const { t } = useI18n()
  if (phase === 'attacker') {
    return (
      <span className="phase-badge">
        <Swords size={13} strokeWidth={1.75} aria-hidden />
        {t('phase.attacker')}
      </span>
    )
  }
  return (
    <span className="phase-badge phase-badge--defend">
      <Shield size={13} strokeWidth={1.75} aria-hidden />
      {t('phase.defender')}
    </span>
  )
}

interface StepFrameProps {
  kicker: string
  title: string
  guidance?: string
  phase?: Phase
  footer?: ReactNode
  children: ReactNode
}

export function StepFrame({ kicker, title, guidance, phase, footer, children }: StepFrameProps) {
  return (
    <section className="step" aria-labelledby="step-title">
      <header className="step-head">
        <div className="row step-head__meta">
          <span className="text-label muted">{kicker}</span>
          {phase ? <PhaseBadge phase={phase} /> : null}
        </div>
        <h2 id="step-title" className="text-section">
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
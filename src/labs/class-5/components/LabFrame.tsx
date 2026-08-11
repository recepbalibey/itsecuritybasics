import type { ReactNode } from 'react'
import { Check, TriangleAlert, Lightbulb } from 'lucide-react'
import { useI18n } from '../../../i18n'

export function LabFrame({ kicker, title, guidance, completed, children }: {
  kicker: string; title: string; guidance?: string; completed?: boolean; children: ReactNode
}) {
  const { t } = useI18n()
  return (
    <section className="step" aria-labelledby="c5-step-title">
      <header className="step-head">
        <div className="row step-head__meta">
          <span className="text-label muted">{kicker}</span>
          {completed ? (
            <span className="tag tag--accent">
              <Check size={11} strokeWidth={2} aria-hidden />
              {t('c5.common.completed')}
            </span>
          ) : null}
        </div>
        <h2 id="c5-step-title" className="text-section">{title}</h2>
        {guidance ? <p className="muted step-head__guidance">{guidance}</p> : null}
      </header>
      <div className="step-body">{children}</div>
    </section>
  )
}

export function Callout({ label, children, tone = 'accent' }: { label?: string; children: ReactNode; tone?: 'accent' | 'neutral' }) {
  return (
    <div className={`callout callout--${tone}`} role="note">
      {label ? <span className="text-label">{label}</span> : null}
      <div className="stack-2">{children}</div>
    </div>
  )
}

export function SimBadge() {
  const { t } = useI18n()
  return (
    <span className="tag tag--neutral sim-badge">
      <TriangleAlert size={11} strokeWidth={2} aria-hidden />
      {t('c5.mission.simLabel')}
    </span>
  )
}

export function Hint({ visible, label, children }: { visible: boolean; label: string; children: ReactNode }) {
  if (!visible) return null
  return (
    <div className="callout callout--neutral" role="note">
      <span className="text-label">
        <Lightbulb size={12} strokeWidth={1.75} aria-hidden style={{ marginRight: 4 }} />
        {label}
      </span>
      <div className="stack-2">{children}</div>
    </div>
  )
}
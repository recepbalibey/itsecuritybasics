import { useState } from 'react'
import { ArrowRight, CheckCircle2, Lightbulb } from 'lucide-react'
import { LabFrame, Callout } from '../components/LabFrame'
import { Button } from '../../../design-system/Button'
import { Status } from '../../../design-system/Status'
import { useClass8Copy } from '../copy'
import { useI18n } from '../../../i18n'
import { ROLES, REFLECTION_OPTIONS } from '../data'
import { awardScore } from '../state'
import type { Lab8Action, Lab8State } from '../types'

interface Props {
  num: number
  isDone: boolean
  state: Lab8State
  dispatch: (a: Lab8Action) => void
  onComplete: () => void
  onExit: () => void
}

export function CareerResult({ num, isDone, state, dispatch, onComplete, onExit }: Props) {
  const { t } = useI18n()
  const { labs } = useClass8Copy()
  const lab = labs[num - 1]

  const [pickedReflection, setPickedReflection] = useState<string>(state.reflectionChoice)
  const [submitted, setSubmitted] = useState(!!state.reflectionChoice)

  const { assessment } = state

  const getRoleById = (id: string | null) => {
    if (!id) return null
    return ROLES.find((r) => r.id === id) ?? null
  }

  const topRoles = [assessment?.top1, assessment?.top2, assessment?.top3]
    .filter(Boolean)
    .map((id) => getRoleById(id as string))
    .filter(Boolean) as Array<(typeof ROLES)[number]>

  const score = awardScore(state)

  const handleReflectionSelect = (id: string) => {
    if (submitted) return
    setPickedReflection(id)
  }

  const handleReflectionSubmit = () => {
    if (!pickedReflection || submitted) return
    dispatch({ type: 'SET_REFLECTION', choice: pickedReflection })
    setSubmitted(true)
  }

  if (!assessment) {
    return (
      <LabFrame kicker={lab.kicker} title={lab.title} guidance={lab.guidance} completed={isDone}>
        <div className="stack-5">
          <Status tone="neutral" icon="info">
            {t('c8.result.empty')}
          </Status>
        </div>
      </LabFrame>
    )
  }

  return (
    <LabFrame kicker={lab.kicker} title={lab.title} guidance={lab.guidance} completed={isDone}>
      <div className="stack-5">
        <Callout label={t('c8.result.signalTitle')}>
          <p className="muted">{t('c8.result.signalLead')}</p>
        </Callout>

        {topRoles.map((role, i) => {
          return (
            <div key={role.id} className="c8-result__card">
              {i === 0 && (
                <h3 className="text-section">{t('c8.result.signalHeading')}</h3>
              )}
              <div className="c8-result__role">{role.name}</div>
              <div className="c8-result__why">
                {role.primaryQuestion}
              </div>
              <p className="muted" style={{ marginTop: 'var(--space-2)' }}>
                {role.shortDesc}
              </p>
              <div className="c8-result__skills">
                {role.hardSkills.slice(0, 4).map((skill) => (
                  <span key={skill} className="c8-result__skill">
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )
        })}

        <Callout label={t('c8.result.reflectionTitle')}>
          <p className="muted">{t('c8.result.reflectionLead')}</p>

          <div className="stack-2" style={{ marginTop: 'var(--space-2)' }}>
            {REFLECTION_OPTIONS.map((opt) => (
              <div
                key={opt.id}
                className={
                  'c8-path__arrow' +
                  (pickedReflection === opt.id ? ' is-selected' : '')
                }
                onClick={() => handleReflectionSelect(opt.id)}
              >
                <Lightbulb size={16} strokeWidth={1.5} aria-hidden />
                <div>
                  <strong>{opt.label}</strong>
                  <p className="muted">{opt.desc}</p>
                  <p className="muted" style={{ fontSize: 11 }}>
                    {t('c8.result.recClasses')}: {opt.recommendation}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {!submitted ? (
            <div className="row" style={{ marginTop: 'var(--space-3)' }}>
              <Button onClick={handleReflectionSubmit} disabled={!pickedReflection}>
                {t('c8.result.submitReflection')}
              </Button>
            </div>
          ) : null}
        </Callout>

        {submitted ? (
          <>
            <div className="c2-panel">
              <div className="row">
                <CheckCircle2 size={20} strokeWidth={1.75} aria-hidden />
                <span className="text-section">{t('c8.result.completeTitle')}</span>
              </div>
              <p className="muted">{t('c8.result.completeLead')}</p>
              <Status tone="accent" icon="check">
                {t('c8.result.completeScore', { score, max: 100 })}
              </Status>

              <div className="row" style={{ marginTop: 'var(--space-3)', gap: 'var(--space-3)' }}>
                <Button onClick={onComplete}>
                  {t('c8.result.finishLabel')}
                </Button>
                <Button variant="secondary" onClick={onExit}>
                  {t('c8.result.exitCta')}
                  <ArrowRight size={16} strokeWidth={1.75} aria-hidden />
                </Button>
              </div>
            </div>
          </>
        ) : null}
      </div>
    </LabFrame>
  )
}

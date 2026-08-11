import { useState } from 'react'
import { ArrowRight, CheckCircle2 } from 'lucide-react'
import { LabFrame, Callout } from '../components/LabFrame'
import { Button } from '../../../design-system/Button'
import { Status } from '../../../design-system/Status'
import { useClass5Copy } from '../copy'
import { useI18n } from '../../../i18n'
import { awardScore } from '../state'
import { EMAIL_INDICATORS, REFLECTION_QUESTIONS } from '../data'
import type { Lab5Action, Lab5State } from '../types'

interface Props {
  num: number
  isDone: boolean
  state: Lab5State
  dispatch: (a: Lab5Action) => void
  onComplete: () => void
  onExit: () => void
}

export function Debrief({ num, isDone, state, dispatch, onComplete, onExit }: Props) {
  const { t } = useI18n()
  const { labs } = useClass5Copy()
  const lab = labs[num - 1]

  const [reflections, setReflections] = useState<Record<string, string>>({})
  const [submitted, setSubmitted] = useState(state.reflectionDone)

  const totalScore = awardScore(state)
  const maxTotal = 100

  const scoreRows = [
    {
      label: t('c5.debrief.scoreRow.detection'),
      value: state.seIndicators,
      max: EMAIL_INDICATORS.length,
    },
    {
      label: t('c5.debrief.scoreRow.classification'),
      value: state.seClassifiedCorrect,
      max: Math.max(1, state.seClassifiedTotal),
    },
    {
      label: t('c5.debrief.scoreRow.chain'),
      value: state.chainCorrect,
      max: Math.max(1, state.chainTotal),
    },
    {
      label: t('c5.debrief.scoreRow.defense'),
      value: state.defenseScore,
      max: Math.max(1, state.defenseMax),
    },
    {
      label: t('c5.debrief.scoreRow.response'),
      value: state.responseCorrect,
      max: Math.max(1, state.responseTotal),
    },
  ]

  const handleReflectionChange = (id: string, value: string) => {
    setReflections((prev) => ({ ...prev, [id]: value }))
  }

  const handleSubmitReflections = () => {
    setSubmitted(true)
    dispatch({ type: 'SET_REFLECTION', done: true })
  }

  return (
    <LabFrame kicker={lab.kicker} title={lab.title} guidance={lab.guidance} completed={isDone}>
      <div className="stack-5">
        <Callout label={t('c5.debrief.question')} tone="accent">
          <p className="muted">{t('c5.debrief.takeaways.t1')}</p>
        </Callout>

        <div className="c5-takeaway">
          {[1, 2, 3, 4, 5].map((n) => (
            <div key={n} className="c5-takeaway__item">
              <span className="c5-takeaway__num">{n}</span>
              <span className="text-label">
                {t(`c5.debrief.takeaways.t${n}`)}
              </span>
            </div>
          ))}
        </div>

        <div className="c2-panel">
          <span className="text-label">{t('c5.debrief.scoreTitle')}</span>
          <p className="muted">{t('c5.debrief.scoreSub')}</p>

          <div className="c5-score" style={{ marginTop: 'var(--space-3)' }}>
            {scoreRows.map((row, i) => (
              <div key={i} className="c5-score__row">
                <span className="c5-score__label">{row.label}</span>
                <span className="c5-score__val">
                  {row.value}/{row.max}
                </span>
              </div>
            ))}
            <hr style={{ border: 0, borderTop: '1px solid var(--color-border)' }} />
            <div className="c5-score__row">
              <span className="text-label">{t('c5.debrief.scoreTitle')}</span>
              <span className="c5-score__val">
                {totalScore}/{maxTotal}
              </span>
            </div>
          </div>
        </div>

        <Callout label={t('c5.debrief.missedTitle')} tone="neutral">
          <p className="muted">{t('c5.debrief.missedBody')}</p>
        </Callout>

        <div className="c2-panel">
          <span className="text-label">{t('c5.debrief.reflectionTitle')}</span>
          <p className="muted">{t('c5.debrief.reflectionLead')}</p>

          <div className="c5-reflect" style={{ marginTop: 'var(--space-3)' }}>
            {REFLECTION_QUESTIONS.map((q) => (
              <div key={q.id} className="c5-reflect__q">
                <span className="text-label">
                  {t(`c5.debrief.reflectionQ.${q.id}`)}
                </span>
                <textarea
                  value={reflections[q.id] || ''}
                  onChange={(e) => handleReflectionChange(q.id, e.target.value)}
                  placeholder={t(`c5.debrief.reflectionQ.${q.id}`)}
                  disabled={submitted}
                />
              </div>
            ))}
          </div>

          {!submitted ? (
            <div className="row" style={{ marginTop: 'var(--space-3)' }}>
              <Button onClick={handleSubmitReflections}>
                {t('c5.common.check')}
              </Button>
            </div>
          ) : (
            <Status tone="accent" icon="check" className="c5-score">
              {t('c5.debrief.completeTitle')}
            </Status>
          )}
        </div>

        {submitted ? (
          <div className="c2-panel">
            <span className="text-section">
              <CheckCircle2 size={20} strokeWidth={1.75} aria-hidden style={{ marginRight: 'var(--space-2)' }} />
              {t('c5.debrief.completeTitle')}
            </span>
            <p className="muted">{t('c5.debrief.completeSub')}</p>
            <Status tone="accent" icon="check">
              {t('c5.debrief.completeScore', { score: totalScore, max: maxTotal })}
            </Status>

            <div className="row" style={{ marginTop: 'var(--space-3)', gap: 'var(--space-3)' }}>
              <Button onClick={onComplete}>
                {t('c5.debrief.finishLabel')}
              </Button>
              <Button variant="secondary" onClick={onExit}>
                {t('c5.debrief.cta')}
                <ArrowRight size={16} strokeWidth={1.75} aria-hidden />
              </Button>
            </div>
          </div>
        ) : null}
      </div>
    </LabFrame>
  )
}

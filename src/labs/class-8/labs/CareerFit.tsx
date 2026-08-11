import { useState } from 'react'
import { ArrowRight, Target } from 'lucide-react'
import { LabFrame, Callout } from '../components/LabFrame'
import { Button } from '../../../design-system/Button'
import { Status } from '../../../design-system/Status'
import { useClass8Copy } from '../copy'
import { useI18n } from '../../../i18n'
import { ASSESSMENT_QUESTIONS } from '../data'
import { computeAssessment } from '../logic/assessment'
import type { Lab8Action, Lab8State } from '../types'

interface Props {
  num: number
  isDone: boolean
  state: Lab8State
  dispatch: (a: Lab8Action) => void
  onComplete: () => void
}

export function CareerFit({ num, isDone, dispatch, onComplete }: Props) {
  const { t } = useI18n()
  const { labs } = useClass8Copy()
  const lab = labs[num - 1]

  const [qIdx, setQIdx] = useState(0)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [computed, setComputed] = useState(false)

  const question = ASSESSMENT_QUESTIONS[qIdx]

  const handleAnswer = (optionId: string) => {
    const next = { ...answers, [question.id]: optionId }
    setAnswers(next)

    if (qIdx + 1 < ASSESSMENT_QUESTIONS.length) {
      setQIdx((prev) => prev + 1)
    } else {
      const result = computeAssessment(next)
      dispatch({ type: 'SET_ASSESSMENT', result })
      setComputed(true)
    }
  }

  return (
    <LabFrame kicker={lab.kicker} title={lab.title} guidance={lab.guidance} completed={isDone}>
      <div className="stack-5">
        {!computed ? (
          <>
            <Callout label={t('c8.fit.lead')}>
              <p className="muted">{t('c8.fit.desc')}</p>
            </Callout>

            <div className="row">
              <span className="text-label">
                {t('c8.fit.progress')} {qIdx + 1}/{ASSESSMENT_QUESTIONS.length}
              </span>
            </div>

            <div className="c2-panel">
              <Target size={16} strokeWidth={1.5} aria-hidden />
              <span className="text-label">{question.text}</span>

              <div className="stack-2" style={{ marginTop: 'var(--space-3)' }}>
                {question.options.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    className="c5-tech-btn"
                    onClick={() => handleAnswer(opt.id)}
                    disabled={isDone}
                  >
                    <strong>{opt.id}.</strong> {opt.text}
                  </button>
                ))}
              </div>
            </div>
          </>
        ) : (
          <>
            <Status tone="accent" icon="check">
              {t('c8.fit.computed')}
            </Status>

            <div className="row">
              <Button onClick={onComplete}>
                {t('c8.common.continue')}
                <ArrowRight size={16} strokeWidth={1.75} aria-hidden />
              </Button>
            </div>
          </>
        )}
      </div>
    </LabFrame>
  )
}

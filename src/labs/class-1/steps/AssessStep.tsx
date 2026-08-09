import { ArrowRight, Check, X } from 'lucide-react'
import type { ReactNode } from 'react'
import { StepFrame } from '../components/StepFrame'
import { Button } from '../../../design-system/Button'
import { useI18n } from '../../../i18n'
import { useLabCopy } from '../copy'
import type { ControlId } from '../types'

interface AssessStepProps {
  enabled: ControlId[]
  hasRecovery: boolean
  hasMonitoring: boolean
  objectivesReached: boolean
  quiz: Record<number, number>
  onAnswer: (q: number, a: number) => void
  onContinue: () => void
}

function NistItem({ name, title, done, children }: { name: string; title: string; done: boolean; children: ReactNode }) {
  return (
    <div className={`nist${done ? ' is-done' : ''}`}>
      <span className="nist__head">
        <span className="nist__name text-mono">{name}</span>
        <span className="nist__dot" aria-hidden>
          {done ? <Check size={12} strokeWidth={2.2} /> : null}
        </span>
      </span>
      <span className="nist__title">{title}</span>
      <span className="muted">{children}</span>
    </div>
  )
}

export function AssessStep({
  enabled,
  hasRecovery,
  hasMonitoring,
  objectivesReached,
  quiz,
  onAnswer,
  onContinue,
}: AssessStepProps) {
  const { t } = useI18n()
  const { controlNames, quiz: quizData } = useLabCopy()
  const controlNamesText = enabled.length ? enabled.map((id) => controlNames[id]).join(', ') : 'none'
  const allAnswered = quizData.every((q) => quiz[q.id] !== undefined)
  const correct = quizData.filter((q) => quiz[q.id] === q.answer).length

  return (
    <StepFrame
      kicker={t('steps.assess.kicker')}
      phase="defender"
      title={t('steps.assess.title')}
      guidance={t('steps.assess.guidance')}
      footer={
        <div className="row step-footer">
          <Button onClick={onContinue} disabled={!allAnswered}>
            {t('common.submit')}
            <ArrowRight size={16} strokeWidth={1.75} aria-hidden />
          </Button>
          {!allAnswered ? (
            <span className="muted" style={{ fontSize: 'var(--text-label)' }}>
              {t('steps.assess.answerAll')}
            </span>
          ) : (
            <span className="accent-text text-mono">{t('common.correctCount', { correct, total: quizData.length })}</span>
          )}
        </div>
      }
    >
      <div className="stack-5">
        <section className="stack-3">
          <span className="text-label muted">{t('steps.assess.nistLabel')}</span>
          <div className="nist-grid">
            <NistItem name="IDENTIFY" title={t('steps.assess.identify.title')} done>
              {t('steps.assess.identify.body')}
            </NistItem>
            <NistItem name="PROTECT" title={t('steps.assess.protect.title')} done>
              {t('steps.assess.protect.body', { controls: controlNamesText })}
            </NistItem>
            <NistItem name="DETECT" title={t(hasMonitoring ? 'steps.assess.detectYes.title' : 'steps.assess.detectNo.title')} done={hasMonitoring}>
              {t(hasMonitoring ? 'steps.assess.detectYes.body' : 'steps.assess.detectNo.body')}
            </NistItem>
            <NistItem name="RESPOND" title={t(objectivesReached ? 'steps.assess.respondLate.title' : 'steps.assess.respondEarly.title')} done={!objectivesReached}>
              {t(objectivesReached ? 'steps.assess.respondLate.body' : 'steps.assess.respondEarly.body')}
            </NistItem>
            <NistItem name="RECOVER" title={t(hasRecovery ? 'steps.assess.recoverYes.title' : 'steps.assess.recoverNo.title')} done={hasRecovery}>
              {t(hasRecovery ? 'steps.assess.recoverYes.body' : 'steps.assess.recoverNo.body')}
            </NistItem>
          </div>
        </section>

        <section className="stack-3">
          <span className="text-label muted">{t('steps.assess.scenarioCheck')}</span>
          <div className="stack-3">
            {quizData.map((q) => {
              const answered = quiz[q.id] !== undefined
              const isCorrect = quiz[q.id] === q.answer
              return (
                <div key={q.id} className="quiz">
                  <p className="quiz__scenario muted">{q.scenario}</p>
                  <p className="quiz__question">{q.question}</p>
                  <div className="quiz__options">
                    {q.options.map((opt, i) => {
                      const selected = quiz[q.id] === i
                      const isAnswer = i === q.answer
                      return (
                        <button
                          key={i}
                          type="button"
                          className={[
                            'quiz__opt',
                            selected ? ' is-on' : '',
                            answered && selected && !isCorrect ? ' is-wrong' : '',
                            answered && isAnswer ? ' is-right' : '',
                          ].join(' ')}
                          onClick={() => onAnswer(q.id, i)}
                          aria-pressed={selected}
                        >
                          <span className="quiz__opt-key">{String.fromCharCode(65 + i)}</span>
                          {opt}
                          {answered && isAnswer ? <Check size={14} strokeWidth={2} aria-hidden className="quiz__opt-icon" /> : null}
                          {selected && !isCorrect ? <X size={14} strokeWidth={2} aria-hidden className="quiz__opt-icon" /> : null}
                        </button>
                      )
                    })}
                  </div>
                  {answered ? (
                    <p className={isCorrect ? 'quiz__feedback is-good' : 'quiz__feedback is-bad'}>
                      {(isCorrect ? t('steps.assess.correct') : t('steps.assess.notQuite')) + q.why}
                    </p>
                  ) : null}
                </div>
              )
            })}
          </div>
        </section>
      </div>
    </StepFrame>
  )
}
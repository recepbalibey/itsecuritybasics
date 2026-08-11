import { useState } from 'react'
import { ArrowRight, Info } from 'lucide-react'
import { LabFrame, Callout } from '../components/LabFrame'
import { Button } from '../../../design-system/Button'
import { Status } from '../../../design-system/Status'
import { useClass5Copy } from '../copy'
import { useI18n } from '../../../i18n'
import { evaluateDefense, checkIrChoice } from '../logic/defense'
import { IR_QUESTIONS, DEFENSE_OPTIONS } from '../data'
import type { Lab5Action, Lab5State } from '../types'

type Phase = 'ir' | 'defense'

interface Props {
  num: number
  isDone: boolean
  state: Lab5State
  dispatch: (a: Lab5Action) => void
  onComplete: () => void
}

export function IncidentResponder({ num, isDone, dispatch, onComplete }: Props) {
  const { t } = useI18n()
  const { labs } = useClass5Copy()
  const lab = labs[num - 1]

  const [phase, setPhase] = useState<Phase>('ir')
  const [irIndex, setIrIndex] = useState(0)
  const [irPicked, setIrPicked] = useState<number | null>(null)
  const [irFeedback, setIrFeedback] = useState<{ correct: boolean; explanation: string } | null>(null)
  const [irDone, setIrDone] = useState(false)

  const [defSelected, setDefSelected] = useState<string[]>([])
  const [defEval, setDefEval] = useState<ReturnType<typeof evaluateDefense> | null>(null)
  const [defDone, setDefDone] = useState(false)

  const question = IR_QUESTIONS[irIndex]
  const irAllDone = irDone || irIndex >= IR_QUESTIONS.length

  const handleIrPick = (idx: number) => {
    if (irPicked !== null) return
    setIrPicked(idx)
    const result = checkIrChoice(question, idx)
    setIrFeedback(result)
    dispatch({ type: 'ADD_RESPONSE', ok: result.correct })
  }

  const handleIrNext = () => {
    const next = irIndex + 1
    if (next >= IR_QUESTIONS.length) {
      setIrDone(true)
      setPhase('defense')
    } else {
      setIrIndex(next)
      setIrPicked(null)
      setIrFeedback(null)
    }
  }

  const toggleDef = (id: string) => {
    if (defEval) return
    setDefSelected((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id)
      if (prev.length >= 3) return prev
      return [...prev, id]
    })
  }

  const handleDefEvaluate = () => {
    const result = evaluateDefense(defSelected)
    setDefEval(result)
    setDefDone(true)
  }

  return (
    <LabFrame kicker={lab.kicker} title={lab.title} guidance={lab.guidance} completed={isDone}>
      <div className="stack-5">
        <div className="c4-modes" role="tablist" aria-label="Response phases">
          <button
            type="button"
            role="tab"
            aria-selected={phase === 'ir'}
            className={`c4-modes__btn${phase === 'ir' ? ' is-active' : ''}`}
            onClick={() => setPhase('ir')}
          >
            {t('c5.respond.incidentLabel')}{irDone ? ' ✓' : ''}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={phase === 'defense'}
            className={`c4-modes__btn${phase === 'defense' ? ' is-active' : ''}`}
            onClick={() => setPhase('defense')}
          >
            {t('c5.respond.defenseTitle')}{defDone ? ' ✓' : ''}
          </button>
        </div>

        {phase === 'ir' && (
          <>
            {!irAllDone ? (
              <>
                <Callout label={t('c5.respond.question')} tone="accent">
                  <p className="muted">{question.prompt}</p>
                </Callout>

                <div className="stack-2">
                  {question.options.map((opt, idx) => (
                    <button
                      key={idx}
                      type="button"
                      className={`c5-control${irPicked === idx ? ' is-active' : ''}`}
                      onClick={() => handleIrPick(idx)}
                      disabled={irPicked !== null}
                      style={{ textAlign: 'left', padding: 'var(--space-2) var(--space-3)' }}
                    >
                      {opt}
                    </button>
                  ))}
                </div>

                {irFeedback ? (
                  <Status
                    tone={irFeedback.correct ? 'accent' : 'neutral'}
                    icon={irFeedback.correct ? 'check' : 'info'}
                  >
                    {irFeedback.explanation}
                  </Status>
                ) : null}

                {irPicked !== null ? (
                  <div className="row">
                    <Button onClick={handleIrNext}>
                      {t('c5.common.next')}
                      <ArrowRight size={16} strokeWidth={1.75} aria-hidden />
                    </Button>
                  </div>
                ) : null}
              </>
            ) : (
              <Status tone="accent" icon="check">
                {t('c5.respond.incidentLabel')} {t('c5.common.completed')}
              </Status>
            )}
          </>
        )}

        {phase === 'defense' && (
          <>
            <Callout label={t('c5.respond.defenseTitle')} tone="accent">
              <p className="muted">{t('c5.respond.defenseLead')}</p>
            </Callout>

            <div className="c5-case">
              <div className="row" style={{ gap: 'var(--space-3)', flexWrap: 'wrap' }}>
                <span className="text-label">{t('c5.respond.defensePrompt')}</span>
                <span className="text-label muted">
                  {t('c5.respond.defenseScore', { n: defSelected.length })}
                </span>
              </div>
            </div>

            <div className="c5-defense">
              <div className="row" style={{ gap: 'var(--space-2)', flexWrap: 'wrap' }}>
                {DEFENSE_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    className={`c5-control${defSelected.includes(opt.id) ? ' is-active' : ''}`}
                    onClick={() => toggleDef(opt.id)}
                    disabled={defEval !== null}
                  >
                    {t(`c5.defend.controls.${opt.id}`)}
                  </button>
                ))}
              </div>
            </div>

            {defEval ? (
              <>
                <Status tone="accent" icon="check">
                  {t('c5.respond.defenseScore', { n: defEval.score })} ({defEval.score}/{defEval.maxScore})
                </Status>

                {defSelected.length > 0 ? (
                  <div className="c2-panel">
                    <span className="text-label">{t('c5.respond.whyTitle')}</span>
                    <div className="stack-3" style={{ marginTop: 'var(--space-2)' }}>
                      {defSelected.map((id) => (
                        <div key={id} className="row" style={{ gap: 'var(--space-2)' }}>
                          <Info size={14} strokeWidth={1.5} aria-hidden style={{ flexShrink: 0 }} />
                          <span className="text-label">
                            {t(`c5.defend.controls.${id}`)}:{' '}
                            <span className="muted">
                              {t(`c5.respond.why${id.split('-').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join('')}`)}
                            </span>
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : null}
              </>
            ) : (
              <div className="row">
                <Button
                  onClick={handleDefEvaluate}
                  disabled={defSelected.length !== 3}
                >
                  {t('c5.common.check')}
                </Button>
              </div>
            )}

            {irDone && defDone ? (
              <div className="row">
                <Button onClick={onComplete}>
                  {t('c5.common.continue')}
                  <ArrowRight size={16} strokeWidth={1.75} aria-hidden />
                </Button>
              </div>
            ) : null}
          </>
        )}
      </div>
    </LabFrame>
  )
}

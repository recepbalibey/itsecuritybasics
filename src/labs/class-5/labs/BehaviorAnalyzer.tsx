import { useState } from 'react'
import { ArrowRight, CheckCircle2 } from 'lucide-react'
import { LabFrame, Callout } from '../components/LabFrame'
import { Button } from '../../../design-system/Button'
import { Status } from '../../../design-system/Status'
import { useClass5Copy } from '../copy'
import { useI18n } from '../../../i18n'
import { BEHAVIOR_LOG, PERSISTENCE_QUESTIONS, C2_CONNECTIONS } from '../data'
import { checkBehavior, behaviorLabel, type BehaviorType } from '../logic/behavior'
import type { Lab5Action, Lab5State } from '../types'

interface Props {
  num: number
  isDone: boolean
  state: Lab5State
  dispatch: (a: Lab5Action) => void
  onComplete: () => void
}

const BEHAVIOR_OPTIONS: BehaviorType[] = [
  'credential-theft',
  'persistence',
  'c2-communication',
  'data-collection',
  'exfiltration',
  'execution',
]

const suspiciousEntries = BEHAVIOR_LOG.filter((e) => e.suspicious && e.behavior)

export function BehaviorAnalyzer({ num, isDone, dispatch, onComplete }: Props) {
  const { t } = useI18n()
  const { labs } = useClass5Copy()
  const lab = labs[num - 1]

  const [phase, setPhase] = useState<1 | 2 | 3>(1)

  const [classifications, setClassifications] = useState<Record<string, BehaviorType | null>>({})
  const [feedbackMap, setFeedbackMap] = useState<Record<string, { correct: boolean; hint: string }>>({})

  const [persPicked, setPersPicked] = useState<number | null>(null)
  const [persChecked, setPersChecked] = useState(false)

  const [c2Marked, setC2Marked] = useState<Record<number, boolean>>({})
  const [c2Checked, setC2Checked] = useState(false)
  const [c2Correct, setC2Correct] = useState(false)

  const classifiedCount = Object.keys(classifications).length
  const behaviorCorrect = Object.values(feedbackMap).filter((f) => f.correct).length
    + (persChecked && persPicked === PERSISTENCE_QUESTIONS[0].correctIndex ? 1 : 0)
    + (c2Checked && c2Correct ? 1 : 0)

  const allPhasesEngaged =
    classifiedCount >= suspiciousEntries.length && persChecked && c2Checked

  const handleClassify = (id: string, guess: BehaviorType) => {
    if (classifications[id] !== undefined || isDone) return
    const entry = suspiciousEntries.find((e) => e.message === id)
    if (!entry || !entry.behavior) return

    setClassifications((prev) => ({ ...prev, [id]: guess }))
    const result = checkBehavior(guess, entry.behavior!)
    setFeedbackMap((prev) => ({ ...prev, [id]: result }))
    dispatch({ type: 'ADD_BEHAVIOR', ok: result.correct })
  }

  const handlePersPick = (idx: number) => {
    if (persChecked || isDone) return
    setPersPicked(idx)
  }

  const handlePersCheck = () => {
    if (persChecked || persPicked === null) return
    setPersChecked(true)
    const correct = persPicked === PERSISTENCE_QUESTIONS[0].correctIndex
    dispatch({ type: 'ADD_BEHAVIOR', ok: correct })
  }

  const toggleC2 = (idx: number) => {
    if (c2Checked || isDone) return
    setC2Marked((prev) => ({ ...prev, [idx]: !prev[idx] }))
  }

  const handleC2Check = () => {
    if (c2Checked) return
    const allCorrect = C2_CONNECTIONS.every((conn, i) => {
      const marked = c2Marked[i] ?? false
      return marked === conn.suspicious
    })
    setC2Correct(allCorrect)
    setC2Checked(true)
    dispatch({ type: 'ADD_BEHAVIOR', ok: allCorrect })
  }

  const canContinue = allPhasesEngaged && behaviorCorrect >= 3

  return (
    <LabFrame kicker={lab.kicker} title={lab.title} guidance={lab.guidance} completed={isDone}>
      <div className="stack-5">
        <Callout label={t('c5.behavior.question')}>
          <p className="muted">{t('c5.behavior.endpointLead')}</p>
        </Callout>

        {phase >= 1 ? (
          <div>
            <div className="row">
              <h3 className="text-label">{t('c5.behavior.endpointTitle')}</h3>
              {classifiedCount >= suspiciousEntries.length ? (
                <span className="tag tag--accent">
                  <CheckCircle2 size={11} strokeWidth={2} aria-hidden />
                  {t('c5.behavior.phaseDone')}
                </span>
              ) : null}
            </div>

            <div className="c5-log">
              <div className="c5-log__row c5-log__head">
                <span className="c5-log__time">{t('c5.behavior.time')}</span>
                <span className="c5-log__msg">{t('c5.behavior.logLabel')}</span>
                <span className="c5-log__status">{t('c5.behavior.classifyPrompt')}</span>
              </div>
              {BEHAVIOR_LOG.map((entry, i) => {
                const isSuspicious = entry.suspicious && entry.behavior
                const key = entry.message
                const picked = classifications[key]
                const fb = feedbackMap[key]
                return (
                  <div
                    key={i}
                    className={`c5-log__row${entry.suspicious ? ' is-suspicious' : ''}`}
                  >
                    <span className="c5-log__time">{entry.time}</span>
                    <span className="c5-log__msg">{entry.message}</span>
                    <span className="c5-log__status">
                      {isSuspicious ? (
                        picked !== undefined ? (
                          <span className={`tag tag--${fb?.correct ? 'accent' : 'neutral'}`}>
                            {behaviorLabel(picked!)}
                          </span>
                        ) : (
                          <select
                            className="c5-log__select"
                            value=""
                            onChange={(e) => {
                              if (e.target.value) handleClassify(key, e.target.value as BehaviorType)
                            }}
                          >
                            <option value="" disabled>
                              {t('c5.behavior.classifyPrompt')}
                            </option>
                            {BEHAVIOR_OPTIONS.map((opt) => (
                              <option key={opt} value={opt}>
                                {t(`c5.behavior.behaviors.${opt}`)}
                              </option>
                            ))}
                          </select>
                        )
                      ) : (
                        <span className="muted">{t('c5.behavior.normalNote')}</span>
                      )}
                    </span>
                  </div>
                )
              })}
            </div>

            {Object.values(feedbackMap).map((fb, i) => (
              <Status
                key={i}
                tone={fb.correct ? 'accent' : 'neutral'}
                icon={fb.correct ? 'check' : 'info'}
              >
                {fb.hint}
              </Status>
            ))}

            {classifiedCount >= suspiciousEntries.length ? (
              <div className="row">
                <Button variant="secondary" onClick={() => setPhase(2)}>
                  {t('c5.behavior.nextPhase')}
                  <ArrowRight size={16} strokeWidth={1.75} aria-hidden />
                </Button>
              </div>
            ) : null}
          </div>
        ) : null}

        <div className={`c4-divider${phase < 2 ? ' is-hidden' : ''}`} />

        {phase >= 2 ? (
          <div>
            <div className="row">
              <h3 className="text-label">{t('c5.behavior.persistenceTitle')}</h3>
              {persChecked ? (
                <span className="tag tag--accent">
                  <CheckCircle2 size={11} strokeWidth={2} aria-hidden />
                  {t('c5.behavior.phaseDone')}
                </span>
              ) : null}
            </div>

            <p className="muted">{t('c5.behavior.persistenceLead')}</p>

            <Callout label={t('c5.behavior.persistenceQ1')}>
              <div className="stack-2">
                {PERSISTENCE_QUESTIONS[0].options.map((opt, i) => (
                  <button
                    key={i}
                    type="button"
                    className={`c5-decision${persPicked === i ? ' is-selected' : ''}${persChecked && i === PERSISTENCE_QUESTIONS[0].correctIndex ? ' is-correct' : ''}${persChecked && persPicked === i && i !== PERSISTENCE_QUESTIONS[0].correctIndex ? ' is-wrong' : ''}`}
                    onClick={() => handlePersPick(i)}
                    disabled={persChecked}
                  >
                    {opt}
                  </button>
                ))}
              </div>

              {persPicked !== null && !persChecked ? (
                <div className="row" style={{ marginTop: 12 }}>
                  <Button onClick={handlePersCheck} variant="secondary">
                    {t('c5.common.check')}
                  </Button>
                </div>
              ) : null}

              {persChecked ? (
                <Status
                  tone={persPicked === PERSISTENCE_QUESTIONS[0].correctIndex ? 'accent' : 'neutral'}
                  icon={persPicked === PERSISTENCE_QUESTIONS[0].correctIndex ? 'check' : 'info'}
                >
                  {PERSISTENCE_QUESTIONS[0].explanation}
                </Status>
              ) : null}
            </Callout>

            {persChecked ? (
              <div className="row">
                <Button variant="secondary" onClick={() => setPhase(3)}>
                  {t('c5.behavior.nextPhase')}
                  <ArrowRight size={16} strokeWidth={1.75} aria-hidden />
                </Button>
              </div>
            ) : null}
          </div>
        ) : null}

        <div className={`c4-divider${phase < 3 ? ' is-hidden' : ''}`} />

        {phase >= 3 ? (
          <div>
            <div className="row">
              <h3 className="text-label">{t('c5.behavior.c2Title')}</h3>
              {c2Checked ? (
                <span className="tag tag--accent">
                  <CheckCircle2 size={11} strokeWidth={2} aria-hidden />
                  {t('c5.behavior.phaseDone')}
                </span>
              ) : null}
            </div>

            <p className="muted">{t('c5.behavior.c2Lead')}</p>
            <p className="muted">{t('c5.behavior.c2Task')}</p>

            <div className="c5-log">
              <div className="c5-log__row c5-log__head">
                <span className="c5-log__time">{t('c5.behavior.time')}</span>
                <span className="c5-log__msg">{t('c5.behavior.source')}</span>
                <span className="c5-log__msg">{t('c5.behavior.destination')}</span>
                <span className="c5-log__status">{t('c5.behavior.suspLabel')}</span>
              </div>
              {C2_CONNECTIONS.map((conn, i) => (
                <div key={i} className="c5-log__row">
                  <span className="c5-log__time">{conn.time}</span>
                  <span className="c5-log__msg">{conn.source}</span>
                  <span className="c5-log__msg">{conn.dest}</span>
                  <span className="c5-log__status">
                    <label className="c5-check">
                      <input
                        type="checkbox"
                        checked={c2Marked[i] ?? false}
                        onChange={() => toggleC2(i)}
                        disabled={c2Checked}
                      />
                      <span className="c5-check__label">{t('c5.behavior.markSuspicious')}</span>
                    </label>
                  </span>
                </div>
              ))}
            </div>

            {!c2Checked ? (
              <div className="row">
                <Button onClick={handleC2Check} variant="secondary">
                  {t('c5.common.check')}
                </Button>
              </div>
            ) : (
              <Status
                tone={c2Correct ? 'accent' : 'neutral'}
                icon={c2Correct ? 'check' : 'info'}
              >
                {t('c5.behavior.c2Explain')}
              </Status>
            )}
          </div>
        ) : null}

        {canContinue ? (
          <div className="row">
            <Button onClick={onComplete}>
              {t('c5.common.continue')}
              <ArrowRight size={16} strokeWidth={1.75} aria-hidden />
            </Button>
          </div>
        ) : null}
      </div>
    </LabFrame>
  )
}

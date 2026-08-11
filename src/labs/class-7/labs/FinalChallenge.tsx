import { useState } from 'react'
import { ArrowRight, RefreshCw } from 'lucide-react'
import { LabFrame, Callout } from '../components/LabFrame'
import { Button } from '../../../design-system/Button'
import { Status } from '../../../design-system/Status'
import { useClass7Copy } from '../copy'
import { useI18n } from '../../../i18n'
import { DEFENSE_OPTIONS } from '../data'
import type { Lab7Action, Lab7State } from '../types'

const INCIDENTS = [
  { id: 1, descKey: 'c7.challenge.incident1', correct: 'tls' },
  { id: 2, descKey: 'c7.challenge.incident2', correct: 'cert-validation' },
  { id: 3, descKey: 'c7.challenge.incident3', correct: 'vpn' },
  { id: 4, descKey: 'c7.challenge.incident4', correct: 'ssh-verify' },
  { id: 5, descKey: 'c7.challenge.incident5', correct: 'pgp' },
  { id: 6, descKey: 'c7.challenge.incident6', correct: 'signatures' },
  { id: 7, descKey: 'c7.challenge.incident7', correct: 'tls' },
]

interface Props {
  num: number
  isDone: boolean
  state: Lab7State
  dispatch: (a: Lab7Action) => void
  onComplete: () => void
}

export function FinalChallenge({ num, isDone, dispatch, onComplete }: Props) {
  const { t } = useI18n()
  const { labs } = useClass7Copy()
  const lab = labs[num - 1]

  const [index, setIndex] = useState(0)
  const [picks, setPicks] = useState<Record<number, string>>({})
  const [evaluated, setEvaluated] = useState(false)
  const [score, setScore] = useState<number | null>(null)

  const incident = INCIDENTS[index]

  const handlePick = (defId: string) => {
    if (evaluated || isDone) return
    setPicks((prev) => ({ ...prev, [incident.id]: defId }))

    if (index < INCIDENTS.length - 1) {
      setIndex((i) => i + 1)
    }
  }

  const handleRun = () => {
    const answered = INCIDENTS.filter((inc) => picks[inc.id] !== undefined).length
    if (answered < INCIDENTS.length) return

    let correct = 0
    for (const inc of INCIDENTS) {
      if (picks[inc.id] === inc.correct) correct++
    }
    setScore(correct)
    setEvaluated(true)
    dispatch({ type: 'SET_CHALLENGE', score: correct, max: INCIDENTS.length })
  }

  const handleRetry = () => {
    setIndex(0)
    setPicks({})
    setEvaluated(false)
    setScore(null)
  }

  return (
    <LabFrame kicker={lab.kicker} title={lab.title} guidance={lab.guidance} completed={isDone}>
      <div className="stack-5">
        <Callout label={t('c7.challenge.lead')}>
          <p className="muted">{t('c7.challenge.desc')}</p>
        </Callout>

        {!evaluated ? (
          <>
            <div className="row">
              <span className="text-label">
                {t('c7.challenge.eventLabel')} {index + 1}/{INCIDENTS.length}
              </span>
              <span className="muted">
                {t('c7.challenge.answered', { n: Object.keys(picks).length })}
              </span>
            </div>

            <div className="c2-panel">
              <span className="text-label">
                {t('c7.challenge.eventTitle', { id: incident.id })}
              </span>
              <p className="muted" style={{ marginTop: 'var(--space-2)' }}>
                {t(incident.descKey)}
              </p>

              {picks[incident.id] === undefined ? (
                <div className="stack-2" style={{ marginTop: 'var(--space-3)' }}>
                  {DEFENSE_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      className="c5-tech-btn"
                      onClick={() => handlePick(opt.id)}
                      disabled={isDone}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              ) : (
                <div style={{ marginTop: 'var(--space-2)' }}>
                  <span className="tag tag--accent">
                    {DEFENSE_OPTIONS.find((d) => d.id === picks[incident.id])?.label || picks[incident.id]}
                  </span>
                  <span className="muted" style={{ marginLeft: 'var(--space-2)' }}>
                    {t('c7.challenge.selected')}
                  </span>
                </div>
              )}
            </div>

            {Object.keys(picks).length < INCIDENTS.length ? (
              <div className="row" style={{ gap: 'var(--space-2)' }}>
                {INCIDENTS.map((inc) => (
                  <button
                    key={inc.id}
                    type="button"
                    className={'c5-control' + (index + 1 === inc.id ? ' is-active' : '') + (picks[inc.id] !== undefined ? '' : '')}
                    onClick={() => setIndex(inc.id - 1)}
                    style={{ width: 28, height: 28, padding: 0, justifyContent: 'center' }}
                  >
                    {picks[inc.id] !== undefined ? '✓' : inc.id}
                  </button>
                ))}
              </div>
            ) : null}

            <div className="row">
              <Button onClick={handleRun} disabled={Object.keys(picks).length < INCIDENTS.length || isDone}>
                {t('c7.challenge.runBtn')}
              </Button>
            </div>
          </>
        ) : (
          <>
            <Status tone={score === INCIDENTS.length ? 'accent' : 'neutral'} icon={score === INCIDENTS.length ? 'check' : 'info'}>
              {t('c7.challenge.score', { score: score ?? 0, total: INCIDENTS.length })}
            </Status>

            <div className="stack-2">
              {INCIDENTS.map((inc) => (
                <div key={inc.id} className="c6-state__row">
                  <span className="muted">{t(inc.descKey)}</span>
                  <span className={'tag' + (picks[inc.id] === inc.correct ? ' tag--accent' : ' tag--neutral')}>
                    {DEFENSE_OPTIONS.find((d) => d.id === picks[inc.id])?.label || picks[inc.id]}
                  </span>
                  {picks[inc.id] !== inc.correct ? (
                    <span className="muted" style={{ fontSize: 'var(--text-sm)' }}>
                      → {DEFENSE_OPTIONS.find((d) => d.id === inc.correct)?.label}
                    </span>
                  ) : null}
                </div>
              ))}
            </div>

            <div className="row" style={{ gap: 'var(--space-2)' }}>
              <Button onClick={handleRetry} variant="secondary">
                <RefreshCw size={14} strokeWidth={1.75} aria-hidden />
                {t('c7.challenge.retry')}
              </Button>
              <Button onClick={onComplete}>
                {t('c7.common.continue')}
                <ArrowRight size={16} strokeWidth={1.75} aria-hidden />
              </Button>
            </div>
          </>
        )}
      </div>
    </LabFrame>
  )
}

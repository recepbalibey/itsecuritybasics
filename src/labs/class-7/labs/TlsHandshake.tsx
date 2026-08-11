import { useState } from 'react'
import { ArrowRight, AlertTriangle } from 'lucide-react'
import { LabFrame, Callout } from '../components/LabFrame'
import { Button } from '../../../design-system/Button'
import { Status } from '../../../design-system/Status'
import { useClass7Copy } from '../copy'
import { useI18n } from '../../../i18n'
import { TLS_HANDSHAKE, TLS_CASES, checkTlsValidation } from '../logic/tls'
import type { Lab7Action, Lab7State } from '../types'

interface Props {
  num: number
  isDone: boolean
  state: Lab7State
  dispatch: (a: Lab7Action) => void
  onComplete: () => void
}

export function TlsHandshake({ num, isDone, dispatch, onComplete }: Props) {
  const { t } = useI18n()
  const { labs } = useClass7Copy()
  const lab = labs[num - 1]

  const [phase, setPhase] = useState<1 | 2>(1)
  const [expandedStep, setExpandedStep] = useState<number | null>(null)

  const [caseIdx, setCaseIdx] = useState(0)
  const [guess, setGuess] = useState<'ACCEPT' | 'REJECT' | null>(null)
  const [feedback, setFeedback] = useState<string | null>(null)
  const [correctCount, setCorrectCount] = useState(0)
  const [casesDone, setCasesDone] = useState(false)
  const [dispatched, setDispatched] = useState(false)

  const handleGuess = (g: 'ACCEPT' | 'REJECT') => {
    const current = TLS_CASES[caseIdx]
    const result = checkTlsValidation(g, current.expectedDecision)
    setGuess(g)
    setFeedback(result.correct ? t('c7.tls.correctDecision') : t('c7.tls.wrongDecision'))
    if (result.correct) {
      setCorrectCount((c) => c + 1)
      if (!dispatched) {
        dispatch({ type: 'ADD_TLS', ok: true })
      }
    }
    setTimeout(() => {
      if (caseIdx + 1 >= TLS_CASES.length) {
        setCasesDone(true)
        setDispatched(true)
        if (!dispatched) {
          for (let i = 0; i < TLS_CASES.length - correctCount; i++) {
            dispatch({ type: 'ADD_TLS', ok: false })
          }
        }
      } else {
        setCaseIdx((i) => i + 1)
        setGuess(null)
        setFeedback(null)
      }
    }, 1500)
  }

  return (
    <LabFrame kicker={lab.kicker} title={lab.title} guidance={lab.guidance} completed={isDone}>
      <div className="stack-5">
        {phase === 1 ? (
          <>
            <Callout label={t('c7.tls.phase1Title')}>
              <p className="muted">{t('c7.tls.phase1Lead')}</p>
            </Callout>

            <div className="stack-3">
              {TLS_HANDSHAKE.map((step) => (
                <button
                  key={step.id}
                  type="button"
                  className={`c6-mission__chain-row${step.vulnerable ? ' c6-mission__chain-row--warn' : ''}`}
                  onClick={() => setExpandedStep(expandedStep === step.id ? null : step.id)}
                  style={{ textAlign: 'left', width: '100%', cursor: 'pointer' }}
                >
                  <span className="c6-mission__chain-num">{step.id}</span>
                  <div className="stack-1" style={{ flex: 1 }}>
                    <div className="row" style={{ gap: 'var(--space-2)' }}>
                      <span className={'tag' + (step.from === 'client' ? ' tag--accent' : ' tag--neutral')}>
                        {step.from}
                      </span>
                      <span className="text-label">{step.message}</span>
                      {step.vulnerable ? (
                        <AlertTriangle size={14} strokeWidth={1.5} aria-hidden style={{ color: 'var(--color-warning)' }} />
                      ) : null}
                    </div>
                    {expandedStep === step.id ? (
                      <p className="muted" style={{ marginTop: 'var(--space-1)' }}>{step.description}</p>
                    ) : null}
                  </div>
                </button>
              ))}
            </div>

            <div className="row">
              <Button onClick={() => setPhase(2)}>
                {t('c7.tls.nextPhase')}
                <ArrowRight size={16} strokeWidth={1.75} aria-hidden />
              </Button>
            </div>
          </>
        ) : (
          <>
            <Callout label={t('c7.tls.phase2Title')}>
              <p className="muted">{t('c7.tls.phase2Lead')}</p>
            </Callout>

            {!casesDone ? (
              <>
                {TLS_CASES[caseIdx] ? (
                  <div className="c2-panel">
                    <span className="text-label">{t('c7.tls.caseTitle', { id: TLS_CASES[caseIdx].id })}</span>
                    <div className="stack-2" style={{ marginTop: 'var(--space-2)' }}>
                      <div className="c6-state__row">
                        <span className="text-label">{t('c7.tls.hostname')}:</span>
                        <span className="mono">{TLS_CASES[caseIdx].hostname}</span>
                      </div>
                      <div className="c6-state__row">
                        <span className="text-label">{t('c7.tls.certSAN')}:</span>
                        <span className="mono">{TLS_CASES[caseIdx].certSAN}</span>
                      </div>
                      <div className="c6-state__row">
                        <span className="text-label">{t('c7.tls.certValid')}:</span>
                        <span className={TLS_CASES[caseIdx].certValid ? 'tag tag--accent' : 'tag tag--neutral'}>
                          {TLS_CASES[caseIdx].certValid ? t('c7.tls.valid') : t('c7.tls.invalid')}
                        </span>
                      </div>
                      <div className="c6-state__row">
                        <span className="text-label">{t('c7.tls.trustedChain')}:</span>
                        <span className={TLS_CASES[caseIdx].trustedChain ? 'tag tag--accent' : 'tag tag--neutral'}>
                          {TLS_CASES[caseIdx].trustedChain ? t('c7.tls.trusted') : t('c7.tls.untrusted')}
                        </span>
                      </div>
                    </div>

                    <div className="row" style={{ gap: 'var(--space-2)', marginTop: 'var(--space-3)' }}>
                      <Button
                        onClick={() => handleGuess('ACCEPT')}
                        disabled={guess !== null || isDone}
                        variant={guess === 'ACCEPT' ? 'primary' : 'secondary'}
                      >
                        {t('c7.tls.accept')}
                      </Button>
                      <Button
                        onClick={() => handleGuess('REJECT')}
                        disabled={guess !== null || isDone}
                        variant={guess === 'REJECT' ? 'primary' : 'secondary'}
                      >
                        {t('c7.tls.reject')}
                      </Button>
                    </div>
                  </div>
                ) : null}

                {feedback ? (
                  <Status tone={guess === TLS_CASES[caseIdx]?.expectedDecision ? 'accent' : 'neutral'} icon="info">
                    {feedback} , {TLS_CASES[caseIdx]?.reason}
                  </Status>
                ) : null}
              </>
            ) : (
              <Status tone="accent" icon="check">
                {t('c7.tls.allCasesDone')}
              </Status>
            )}

            <div style={{ marginTop: 'var(--space-2)' }}>
              <span className="muted">
                {t('c7.tls.progress', { done: casesDone ? TLS_CASES.length : caseIdx, total: TLS_CASES.length })}
              </span>
            </div>

            {casesDone ? (
              <div className="row">
                <Button onClick={onComplete}>
                  {t('c7.common.continue')}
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

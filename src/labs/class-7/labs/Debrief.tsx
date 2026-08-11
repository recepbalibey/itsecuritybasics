import { useState } from 'react'
import { ArrowRight, CheckCircle2 } from 'lucide-react'
import { LabFrame, Callout } from '../components/LabFrame'
import { Button } from '../../../design-system/Button'
import { Status } from '../../../design-system/Status'
import { useClass7Copy } from '../copy'
import { useI18n } from '../../../i18n'
import { awardScore } from '../state'
import { REFLECTION_QUESTIONS } from '../data'
import { MISCONCEPTIONS } from '../logic/protocol'
import type { Lab7Action, Lab7State } from '../types'

interface Props {
  num: number
  isDone: boolean
  state: Lab7State
  dispatch: (a: Lab7Action) => void
  onComplete: () => void
  onExit: () => void
}

export function Debrief({ num, isDone, state, dispatch, onComplete, onExit }: Props) {
  const { t } = useI18n()
  const { labs } = useClass7Copy()
  const lab = labs[num - 1]

  const [reflections, setReflections] = useState<Record<string, string>>({})
  const [reflectionsSubmitted, setReflectionsSubmitted] = useState(false)
  const [misIdx, setMisIdx] = useState(0)
  const [misAnswers, setMisAnswers] = useState<Record<number, boolean>>({})
  const [misDone, setMisDone] = useState(false)

  const totalScore = awardScore(state)

  const scoreRows = [
    { label: t('c7.debrief.channelLabel'), value: state.channelCorrect, max: Math.max(1, state.channelTotal) },
    { label: t('c7.debrief.tlsLabel'), value: state.tlsCorrect, max: Math.max(1, state.tlsTotal) },
    { label: t('c7.debrief.mitmLabel'), value: state.mitmCorrect, max: Math.max(1, state.mitmTotal) },
    { label: t('c7.debrief.vpnLabel'), value: state.vpnCorrect, max: Math.max(1, state.vpnTotal) },
    { label: t('c7.debrief.sshLabel'), value: state.sshCorrect, max: Math.max(1, state.sshTotal) },
    { label: t('c7.debrief.pgpLabel'), value: state.pgpCorrect, max: Math.max(1, state.pgpTotal) },
    { label: t('c7.debrief.protocolLabel'), value: state.protocolCorrect, max: Math.max(1, state.protocolTotal) },
    { label: t('c7.debrief.challengeLabel'), value: state.challengeScore, max: Math.max(1, state.challengeMax) },
  ]

  const handleReflectionChange = (id: string, value: string) => {
    setReflections((prev) => ({ ...prev, [id]: value }))
  }

  const handleSubmitReflections = () => {
    setReflectionsSubmitted(true)
  }

  const handleMisconception = (answer: boolean) => {
    const stmt = MISCONCEPTIONS[misIdx]
    const correct = answer === stmt.correct
    setMisAnswers((prev) => ({ ...prev, [misIdx]: answer }))
    dispatch({ type: 'ADD_MISCONCEPTION', ok: correct })

    setTimeout(() => {
      if (misIdx + 1 >= MISCONCEPTIONS.length) {
        setMisDone(true)
      } else {
        setMisIdx((i) => i + 1)
      }
    }, 1500)
  }

  return (
    <LabFrame kicker={lab.kicker} title={lab.title} guidance={lab.guidance} completed={isDone}>
      <div className="stack-5">
        <Callout label={t('c7.debrief.question')} tone="accent">
          <p className="muted">{t('c7.debrief.takeawayLead')}</p>
        </Callout>

        <div className="c5-takeaway">
          {[0, 1, 2, 3, 4].map((n) => (
            <div key={n} className="c5-takeaway__item">
              <span className="c5-takeaway__num">{n + 1}</span>
              <span className="text-label">
                {t(`c7.debrief.takeaway.${n}`)}
              </span>
            </div>
          ))}
        </div>

        <div className="c2-panel">
          <span className="text-label">{t('c7.debrief.scoreTitle')}</span>
          <p className="muted">{t('c7.debrief.scoreLead')}</p>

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
              <span className="text-label">{t('c7.debrief.totalScore')}</span>
              <span className="c5-score__val">
                {totalScore}/{100}
              </span>
            </div>
          </div>
        </div>

        <div className="c2-panel">
          <span className="text-label">{t('c7.debrief.reflectionTitle')}</span>
          <p className="muted">{t('c7.debrief.reflectionLead')}</p>

          <div className="c5-reflect" style={{ marginTop: 'var(--space-3)' }}>
            {REFLECTION_QUESTIONS.map((q) => (
              <div key={q.id} className="c5-reflect__q">
                <span className="text-label">{q.prompt}</span>
                <textarea
                  value={reflections[q.id] || ''}
                  onChange={(e) => handleReflectionChange(q.id, e.target.value)}
                  placeholder={q.prompt}
                  disabled={reflectionsSubmitted}
                />
              </div>
            ))}
          </div>

          {!reflectionsSubmitted ? (
            <div className="row" style={{ marginTop: 'var(--space-3)' }}>
              <Button onClick={handleSubmitReflections}>
                {t('c7.debrief.submitReflections')}
              </Button>
            </div>
          ) : (
            <div style={{ marginTop: 'var(--space-3)' }}>
              <Status tone="accent" icon="check">
                {t('c7.debrief.reflectionsDone')}
              </Status>
            </div>
          )}
        </div>

        <div className="c2-panel">
          <span className="text-label">{t('c7.debrief.misconceptionTitle')}</span>
          <p className="muted">{t('c7.debrief.misconceptionLead')}</p>

          {!misDone ? (
            <div style={{ marginTop: 'var(--space-3)' }}>
              <div className="row">
                <span className="text-label">
                  {t('c7.debrief.misconceptionLabel')} {misIdx + 1}/{MISCONCEPTIONS.length}
                </span>
              </div>

              <div className="c2-panel" style={{ marginTop: 'var(--space-2)' }}>
                <span className="text-label">{MISCONCEPTIONS[misIdx].statement}</span>

                {misAnswers[misIdx] === undefined ? (
                  <div className="row" style={{ gap: 'var(--space-2)', marginTop: 'var(--space-3)' }}>
                    <Button onClick={() => handleMisconception(true)}>
                      {t('c7.debrief.trueBtn')}
                    </Button>
                    <Button onClick={() => handleMisconception(false)}>
                      {t('c7.debrief.falseBtn')}
                    </Button>
                  </div>
                ) : (
                  <div style={{ marginTop: 'var(--space-2)' }}>
                    <Status
                      tone={misAnswers[misIdx] === MISCONCEPTIONS[misIdx].correct ? 'accent' : 'neutral'}
                      icon={misAnswers[misIdx] === MISCONCEPTIONS[misIdx].correct ? 'check' : 'info'}
                    >
                      {MISCONCEPTIONS[misIdx].explanation}
                    </Status>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div style={{ marginTop: 'var(--space-3)' }}>
              <Status tone="accent" icon="check">
                {t('c7.debrief.misconceptionDone')}
              </Status>
            </div>
          )}
        </div>

        <div className="c2-panel">
          <span className="text-label">{t('c7.debrief.learnedTitle')}</span>
          <div className="c6-mission__chain" style={{ marginTop: 'var(--space-2)' }}>
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <div key={n} className="c6-mission__chain-row">
                <span className="c6-mission__chain-num">{n}</span>
                <span className="text-label">{t(`c7.debrief.learned.${n - 1}`)}</span>
              </div>
            ))}
          </div>
        </div>

        {reflectionsSubmitted ? (
          <div className="c2-panel">
            <span className="text-section">
              <CheckCircle2 size={20} strokeWidth={1.75} aria-hidden style={{ marginRight: 'var(--space-2)' }} />
              {t('c7.debrief.completeTitle')}
            </span>
            <p className="muted">{t('c7.debrief.completeLead')}</p>
            <Status tone="accent" icon="check">
              {t('c7.debrief.completeScore', { score: totalScore, max: 100 })}
            </Status>

            <div className="row" style={{ marginTop: 'var(--space-3)', gap: 'var(--space-3)' }}>
              <Button onClick={onComplete}>
                {t('c7.debrief.finishLabel')}
              </Button>
              <Button variant="secondary" onClick={onExit}>
                {t('c7.debrief.exitCta')}
                <ArrowRight size={16} strokeWidth={1.75} aria-hidden />
              </Button>
            </div>
          </div>
        ) : null}
      </div>
    </LabFrame>
  )
}

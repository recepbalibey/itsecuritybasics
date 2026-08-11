import { useState } from 'react'
import { ArrowRight, Shield } from 'lucide-react'
import { LabFrame, Callout } from '../components/LabFrame'
import { Button } from '../../../design-system/Button'
import { Status } from '../../../design-system/Status'
import { useClass8Copy } from '../copy'
import { useI18n } from '../../../i18n'
import { ROLE_CHALLENGES } from '../data'
import type { Lab8Action, Lab8State } from '../types'

interface Props {
  num: number
  isDone: boolean
  state: Lab8State
  dispatch: (a: Lab8Action) => void
  onComplete: () => void
}

export function RoleChallenges({ num, isDone, state, dispatch, onComplete }: Props) {
  const { t } = useI18n()
  const { labs } = useClass8Copy()
  const lab = labs[num - 1]

  const [index, setIndex] = useState(0)
  const [picked, setPicked] = useState<number | null>(null)
  const [allDone, setAllDone] = useState(false)

  const challenge = ROLE_CHALLENGES[index]
  const isCorrect = picked === challenge.correctIndex

  const handlePick = (i: number) => {
    if (picked !== null || isDone) return
    setPicked(i)
    dispatch({ type: 'ADD_CHALLENGE', ok: i === challenge.correctIndex })
  }

  const handleNext = () => {
    const next = index + 1
    if (next >= ROLE_CHALLENGES.length) {
      setAllDone(true)
    } else {
      setIndex(next)
      setPicked(null)
    }
  }

  return (
    <LabFrame kicker={lab.kicker} title={lab.title} guidance={lab.guidance} completed={isDone}>
      <div className="stack-5">
        {!allDone ? (
          <>
            <Callout label={t('c8.challenges.lead')}>
              <p className="muted">{t('c8.challenges.desc')}</p>
            </Callout>

            <div className="row">
              <span className="text-label">
                {t('c8.challenges.progress')} {index + 1}/{ROLE_CHALLENGES.length}
              </span>
            </div>

            <div className="c2-panel">
              <Shield size={16} strokeWidth={1.5} aria-hidden />
              <span className="text-label">{t('c8.challenges.scenario')}</span>
              <p className="muted" style={{ marginTop: 'var(--space-2)' }}>
                {challenge.scenario}
              </p>
              <p className="muted" style={{ marginTop: 'var(--space-2)', fontWeight: 600 }}>
                {challenge.question}
              </p>

              <div className="stack-2" style={{ marginTop: 'var(--space-3)' }}>
                {challenge.options.map((opt, i) => (
                  <button
                    key={i}
                    type="button"
                    className={
                      'c5-tech-btn' +
                      (picked === i ? ' is-selected' : '') +
                      (picked !== null && i === challenge.correctIndex ? ' is-correct' : '') +
                      (picked === i && !isCorrect ? ' is-wrong' : '')
                    }
                    onClick={() => handlePick(i)}
                    disabled={picked !== null || isDone}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>

            {picked !== null ? (
              <>
                <Status tone={isCorrect ? 'accent' : 'neutral'} icon={isCorrect ? 'check' : 'info'}>
                  {challenge.explanation}
                </Status>

                <Callout tone="neutral" label={t('c8.challenges.teachLabel')}>
                  <p className="muted">{challenge.teach}</p>
                </Callout>

                <div className="row">
                  <Button onClick={handleNext}>
                    {index + 1 < ROLE_CHALLENGES.length
                      ? t('c8.challenges.nextChallenge')
                      : t('c8.challenges.seeResults')}
                    <ArrowRight size={16} strokeWidth={1.75} aria-hidden />
                  </Button>
                </div>
              </>
            ) : null}
          </>
        ) : (
          <>
            <Status tone="accent" icon="check">
              {t('c8.challenges.score', {
                score: state.challengeCorrect,
                total: state.challengeTotal,
              })}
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

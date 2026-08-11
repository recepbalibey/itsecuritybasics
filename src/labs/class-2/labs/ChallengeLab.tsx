import { useState } from 'react'
import { ArrowRight, Check, Server, MonitorSmartphone, Network } from 'lucide-react'
import { LabFrame, Callout } from '../components/LabFrame'
import { Button } from '../../../design-system/Button'
import { Status } from '../../../design-system/Status'
import { useClass2Copy } from '../copy'
import { useI18n } from '../../../i18n'

interface ChallengeLabProps {
  num: number
  isDone: boolean
  onComplete: () => void
  onScore: (correct: number, total: number) => void
}

export function ChallengeLab({ num, isDone, onComplete, onScore }: ChallengeLabProps) {
  const { t } = useI18n()
  const { labs, findings } = useClass2Copy()
  const lab = labs[num - 1]

  const [picks, setPicks] = useState<Record<number, string>>({})
  const [submitted, setSubmitted] = useState(false)

  const allPicked = findings.every((f) => picks[f.id])

  const submit = () => {
    const correct = findings.filter((f) => picks[f.id] === f.answerId).length
    onScore(correct, findings.length)
    setSubmitted(true)
  }

  const design = [0, 1, 2, 3, 4, 5]

  return (
    <LabFrame kicker={lab.kicker} title={lab.title} guidance={lab.guidance} completed={isDone}>
      <div className="stack-5">
        <Callout label={t('c2.challenge.scenario')}>
          <p className="muted">{t('c2.challenge.scenarioBody')}</p>
        </Callout>

        <div className="c2-arch" aria-label={t('c2.challenge.archLabel')}>
          <div className="c2-arch__node">
            <MonitorSmartphone size={18} strokeWidth={1.5} aria-hidden />
            <span className="text-mono">User A</span>
          </div>
          <Network size={16} strokeWidth={1.5} aria-hidden className="c2-arch__line" />
          <div className="c2-arch__node">
            <Server size={18} strokeWidth={1.5} aria-hidden />
            <span className="text-mono">Server</span>
          </div>
          <Network size={16} strokeWidth={1.5} aria-hidden className="c2-arch__line" />
          <div className="c2-arch__node">
            <MonitorSmartphone size={18} strokeWidth={1.5} aria-hidden />
            <span className="text-mono">User B</span>
          </div>
        </div>

        <div className="c2-panel">
          <span className="text-label">{t('c2.challenge.designTitle')}</span>
          <ol className="c2-list c2-list--num">
            {design.map((i) => (
              <li key={i} className="c2-list__item">
                {t(`c2.challenge.design.${i}`)}
              </li>
            ))}
          </ol>
        </div>

        <p className="muted">{t('c2.challenge.task')}</p>

        <div className="stack-4">
          {findings.map((f) => {
            const picked = picks[f.id]
            return (
              <div key={f.id} className="c2-panel c2-finding">
                <span className="text-label accent-text">{t('c2.challenge.finding', { num: f.id })}</span>
                <p className="muted">{f.problem}</p>
                <div className="c2-options">
                  {f.answers.map((a) => {
                    const isPick = picked === a.id
                    const isRight = submitted && a.id === f.answerId
                    const isWrongPick = submitted && isPick && a.id !== f.answerId
                    return (
                      <button
                        key={a.id}
                        type="button"
                        className={`c2-options__btn${isPick ? ' is-picked' : ''}${isRight ? ' is-correct' : ''}${isWrongPick ? ' is-wrong' : ''}`}
                        onClick={() => setPicks((p) => ({ ...p, [f.id]: a.id }))}
                        disabled={submitted}
                        aria-pressed={isPick}
                      >
                        <span aria-hidden className="c2-options__mark">
                          {isRight ? <Check size={14} strokeWidth={2} /> : null}
                          {isWrongPick ? '✕' : null}
                        </span>
                        {a.label}
                      </button>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </div>

        {!submitted ? (
          <div className="row">
            <Button onClick={submit} disabled={!allPicked}>
              {t('c2.challenge.submit')}
            </Button>
          </div>
        ) : (
          <div className="c2-result">
            <Status tone="accent" icon="check">
              {t('c2.challenge.score', { correct: picksCorrect(), total: findings.length })}
            </Status>
            <Callout tone="neutral" label={t('c2.challenge.review')}>
              <p className="muted">{t('c2.challenge.reviewBody')}</p>
            </Callout>
            <div className="row">
              <Button onClick={onComplete}>
                {t('common.continue')}
                <ArrowRight size={16} strokeWidth={1.75} aria-hidden />
              </Button>
            </div>
          </div>
        )}
      </div>
    </LabFrame>
  )

  function picksCorrect() {
    return findings.filter((f) => picks[f.id] === f.answerId).length
  }
}
import { useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { LabFrame, Callout } from '../components/LabFrame'
import { Button } from '../../../design-system/Button'
import { Status } from '../../../design-system/Status'
import { useClass5Copy } from '../copy'
import { useI18n } from '../../../i18n'
import { SE_SCENARIOS } from '../data'
import { checkSeAnswer, type SeTechnique } from '../logic/social'
import type { Lab5Action, Lab5State } from '../types'

const TECHNIQUES: SeTechnique[] = [
  'phishing',
  'spear-phishing',
  'smishing',
  'vishing',
  'baiting',
  'pretexting',
  'quid-pro-quo',
  'scareware',
  'tailgating',
  'shoulder-surfing',
]


interface Props {
  num: number
  isDone: boolean
  state: Lab5State
  dispatch: (a: Lab5Action) => void
  onComplete: () => void
}

export function SocialClassifier({ num, isDone, state, dispatch, onComplete }: Props) {
  const { t } = useI18n()
  const { labs } = useClass5Copy()
  const lab = labs[num - 1]

  const [index, setIndex] = useState(0)
  const [picked, setPicked] = useState<SeTechnique | null>(null)
  const [feedback, setFeedback] = useState<{ correct: boolean; explanation: string } | null>(null)

  const scenario = SE_SCENARIOS[index]
  const totalScenarios = SE_SCENARIOS.length
  const answeredCount = state.seClassifiedTotal
  const correctCount = state.seClassifiedCorrect
  const allDone = index >= totalScenarios

  const handlePick = (technique: SeTechnique) => {
    if (picked !== null || allDone) return
    setPicked(technique)
    const result = checkSeAnswer(scenario.technique, technique)
    setFeedback(result)
    dispatch({ type: 'ADD_SE_CLASSIFY', ok: result.correct })
  }

  const handleNext = () => {
    const next = index + 1
    setIndex(next)
    setPicked(null)
    setFeedback(null)
  }

  return (
    <LabFrame kicker={lab.kicker} title={lab.title} guidance={lab.guidance} completed={isDone}>
      <div className="stack-5">
        <Callout label={t('c5.social.question')}>
          <p className="muted">{t('c5.social.lead')}</p>
        </Callout>

        <div className="row">
          <span className="text-label">
            {t('c5.social.scenarioLabel', { n: index + 1 })}
          </span>
          <span className="text-label muted">
            {t('c5.social.scoreLabel')}: {correctCount}/{answeredCount}
          </span>
        </div>

        {!allDone ? (
          <>
            <div className="c5-scenario">
              <div className="c5-scenario__head">
                <span className="text-label">
                  {t(`c5.social.channel.${scenario.channel}`)}
                </span>
                <span className="text-label muted">{scenario.sender}</span>
              </div>
              <p className="muted">{scenario.message}</p>
            </div>

            <div className="c5-tech-grid">
              {TECHNIQUES.map((tech) => (
                <button
                  key={tech}
                  type="button"
                  className={`c5-tech-btn${picked === tech ? ' is-selected' : ''}${picked !== null && tech === scenario.technique ? ' is-correct' : ''}${picked === tech && tech !== scenario.technique ? ' is-wrong' : ''}`}
                  onClick={() => handlePick(tech)}
                  disabled={picked !== null}
                >
                  {t(`c5.social.technique.${tech}`)}
                </button>
              ))}
            </div>

            {feedback ? (
              <Status
                tone={feedback.correct ? 'accent' : 'neutral'}
                icon={feedback.correct ? 'check' : 'info'}
              >
                {feedback.explanation}
              </Status>
            ) : null}

            {picked !== null ? (
              <div className="row">
                <Button onClick={handleNext}>
                  {t('c5.common.next')}
                  <ArrowRight size={16} strokeWidth={1.75} aria-hidden />
                </Button>
              </div>
            ) : null}
          </>
        ) : (
          <>
            <Status tone="accent" icon="check">
              {t('c5.social.scoreLabel')}: {correctCount}/{answeredCount}
            </Status>

            <div className="row">
              <Button onClick={onComplete}>
                {t('c5.common.continue')}
                <ArrowRight size={16} strokeWidth={1.75} aria-hidden />
              </Button>
            </div>
          </>
        )}
      </div>
    </LabFrame>
  )
}

import { useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { LabFrame, Callout } from '../components/LabFrame'
import { Button } from '../../../design-system/Button'
import { Status } from '../../../design-system/Status'
import { useClass7Copy } from '../copy'
import { useI18n } from '../../../i18n'
import { checkProtocol, PROTOCOL_SCENARIOS } from '../logic/protocol'
import type { ProtocolChoice } from '../logic/protocol'
import type { Lab7Action, Lab7State } from '../types'

const OPTIONS: ProtocolChoice[] = ['TLS', 'IPsec', 'SSH', 'OpenPGP', 'S/MIME', 'VPN']

interface Props {
  num: number
  isDone: boolean
  state: Lab7State
  dispatch: (a: Lab7Action) => void
  onComplete: () => void
}

export function ProtocolChoice({ num, isDone, state, dispatch, onComplete }: Props) {
  const { t } = useI18n()
  const { labs } = useClass7Copy()
  const lab = labs[num - 1]

  const [index, setIndex] = useState(0)
  const [picked, setPicked] = useState<ProtocolChoice | null>(null)
  const [feedback, setFeedback] = useState<string | null>(null)
  const [allDone, setAllDone] = useState(false)

  const scenario = PROTOCOL_SCENARIOS[index]

  const handlePick = (choice: ProtocolChoice) => {
    if (picked !== null || isDone) return
    setPicked(choice)
    const result = checkProtocol(scenario.id, choice)
    setFeedback(result.explanation)
    dispatch({ type: 'ADD_PROTOCOL', ok: result.correct })
  }

  const handleNext = () => {
    const next = index + 1
    if (next >= PROTOCOL_SCENARIOS.length) {
      setAllDone(true)
    } else {
      setIndex(next)
      setPicked(null)
      setFeedback(null)
    }
  }

  return (
    <LabFrame kicker={lab.kicker} title={lab.title} guidance={lab.guidance} completed={isDone}>
      <div className="stack-5">
        {!allDone ? (
          <>
            <Callout label={t('c7.protocol.lead')}>
              <p className="muted">{t('c7.protocol.desc')}</p>
            </Callout>

            <div className="row">
              <span className="text-label">
                {t('c7.protocol.scenarioLabel')} {index + 1}/{PROTOCOL_SCENARIOS.length}
              </span>
            </div>

            <div className="c2-panel">
              <span className="text-label">{t('c7.protocol.scenario')}</span>
              <p className="muted" style={{ marginTop: 'var(--space-2)' }}>{scenario.description}</p>

              <div className="stack-2" style={{ marginTop: 'var(--space-3)' }}>
                {OPTIONS.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    className={'c5-tech-btn' + (picked === opt ? ' is-selected' : '') + (picked !== null && opt === scenario.correct ? ' is-correct' : '') + (picked === opt && opt !== scenario.correct ? ' is-wrong' : '')}
                    onClick={() => handlePick(opt)}
                    disabled={picked !== null || isDone}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>

            {feedback ? (
              <Status
                tone={picked === scenario.correct ? 'accent' : 'neutral'}
                icon={picked === scenario.correct ? 'check' : 'info'}
              >
                {feedback}
              </Status>
            ) : null}

            {picked !== null ? (
              <div className="row">
                <Button onClick={handleNext}>
                  {index + 1 < PROTOCOL_SCENARIOS.length ? t('c7.protocol.nextScenario') : t('c7.protocol.seeResults')}
                  <ArrowRight size={16} strokeWidth={1.75} aria-hidden />
                </Button>
              </div>
            ) : null}
          </>
        ) : (
          <>
            <Status tone="accent" icon="check">
              {t('c7.protocol.score', { score: state.protocolCorrect, total: PROTOCOL_SCENARIOS.length })}
            </Status>

            <div className="row">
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

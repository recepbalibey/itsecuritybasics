import { useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { LabFrame, Callout } from '../components/LabFrame'
import { Button } from '../../../design-system/Button'
import { Status } from '../../../design-system/Status'
import { useClass6Copy } from '../copy'
import { useI18n } from '../../../i18n'
import { evaluateIds, checkDetectionType, idsVsIpsQuestion, checkFalsePositive } from '../logic/ids'
import { IDS_TRAFFIC, IDS_RULES, DETECTION_SCENARIOS, FALSE_POSITIVE_SCENARIOS } from '../data'
import type { Lab6Action, Lab6State } from '../types'

type Phase = 'detect' | 'types' | 'methods' | 'falsepositive' | 'idsvsips'

const METHODS_EXPLAIN = [
  { method: 'signature', key: 'c6.ids.signatureLabel', descKey: 'c6.ids.signatureDesc' },
  { method: 'anomaly', key: 'c6.ids.anomalyLabel', descKey: 'c6.ids.anomalyDesc' },
  { method: 'policy', key: 'c6.ids.policyLabel', descKey: 'c6.ids.policyDesc' },
]

interface Props {
  num: number
  isDone: boolean
  state: Lab6State
  dispatch: (a: Lab6Action) => void
  onComplete: () => void
}

export function IdsLab({ num, isDone, dispatch, onComplete }: Props) {
  const { t } = useI18n()
  const { labs } = useClass6Copy()
  const lab = labs[num - 1]

  const [phase, setPhase] = useState<Phase>('detect')
  const [engPhases, setEngPhases] = useState<Set<Phase>>(new Set())

  const [detectResult, setDetectResult] = useState<ReturnType<typeof evaluateIds>>([])
  const [detectEvaluated, setDetectEvaluated] = useState(false)

  const [typesIdx, setTypesIdx] = useState(0)
  const [typesGuess, setTypesGuess] = useState<'HIDS' | 'NIDS' | null>(null)
  const [typesFeedback, setTypesFeedback] = useState<string | null>(null)
  const [typesDone, setTypesDone] = useState(false)

  const [fpIdx, setFpIdx] = useState(0)
  const [fpGuess, setFpGuess] = useState<boolean | null>(null)
  const [fpFeedback, setFpFeedback] = useState<string | null>(null)
  const [fpDone, setFpDone] = useState(false)

  const [ipsInline, setIpsInline] = useState<boolean>(false)
  const [ipsShown, setIpsShown] = useState(false)

  const mark = (p: Phase) => setEngPhases((prev) => new Set(prev).add(p))
  const allEng = engPhases.has('detect') && engPhases.has('types') && engPhases.has('methods') && engPhases.has('falsepositive') && engPhases.has('idsvsips')

  const handleEvaluate = () => {
    const allAlerts = IDS_TRAFFIC.flatMap((evt) => evaluateIds(evt, IDS_RULES))
    setDetectResult(allAlerts)
    setDetectEvaluated(true)
    mark('detect')
  }

  const handleTypesGuess = (guess: 'HIDS' | 'NIDS') => {
    const scenario = DETECTION_SCENARIOS[typesIdx]
    const result = checkDetectionType(scenario, guess)
    setTypesGuess(guess)
    setTypesFeedback(result.explanation)
    if (result.correct) {
      if (typesIdx + 1 >= DETECTION_SCENARIOS.length) {
        setTypesDone(true)
        mark('types')
        dispatch({ type: 'ADD_IDS', ok: true })
      } else {
        setTimeout(() => {
          setTypesIdx((i) => i + 1)
          setTypesGuess(null)
          setTypesFeedback(null)
        }, 1000)
      }
    }
  }

  const handleFpGuess = (guess: boolean) => {
    const scenario = FALSE_POSITIVE_SCENARIOS[fpIdx]
    const result = checkFalsePositive(scenario, guess)
    setFpGuess(guess)
    setFpFeedback(result.explanation)
    if (fpIdx + 1 >= FALSE_POSITIVE_SCENARIOS.length) {
      setFpDone(true)
      mark('falsepositive')
    } else {
      setTimeout(() => {
        setFpIdx((i) => i + 1)
        setFpGuess(null)
        setFpFeedback(null)
      }, 1500)
    }
  }

  const handleMethodsDone = () => mark('methods')
  const handleIpsToggle = (inline: boolean) => {
    setIpsInline(inline)
    setIpsShown(true)
    mark('idsvsips')
  }

  return (
    <LabFrame kicker={lab.kicker} title={lab.title} guidance={lab.guidance} completed={isDone}>
      <div className="stack-5">
        <div className="c4-modes" role="tablist" aria-label="IDS phases">
          {([
            ['detect', t('c6.ids.detectLabel')],
            ['types', t('c6.ids.typesLabel')],
            ['methods', t('c6.ids.methodsLabel')],
            ['falsepositive', t('c6.ids.fpLabel')],
            ['idsvsips', t('c6.ids.ipsLabel')],
          ] as [Phase, string][]).map(([p, label]) => (
            <button
              key={p}
              type="button"
              role="tab"
              aria-selected={phase === p}
              className={`c4-modes__btn${phase === p ? ' is-active' : ''}`}
              onClick={() => setPhase(p)}
            >
              {label}{engPhases.has(p) ? ' ✓' : ''}
            </button>
          ))}
        </div>

        {phase === 'detect' ? (
          <>
            <Callout label={t('c6.ids.detectLead')}>
              <p className="muted">{t('c6.ids.detectDesc')}</p>
            </Callout>

            <div className="c6-ids__traffic">
              <span className="text-label">{t('c6.ids.trafficTitle')}</span>
              {IDS_TRAFFIC.map((evt, i) => (
                <div key={i} className="c6-state__row">
                  <span className="mono">{evt.timestamp}</span>
                  <span className="mono">{evt.sourceIP}:{evt.sourcePort}</span>
                  <span className="mono">→ {evt.destIP}:{evt.destPort}</span>
                  <span className="mono">{evt.protocol}</span>
                </div>
              ))}
            </div>

            <div className="c6-ids__traffic">
              <span className="text-label">{t('c6.ids.rulesTitle')}</span>
              {IDS_RULES.map((rule) => (
                <div key={rule.id} className="c6-state__row">
                  <span className="tag tag--neutral">{rule.method}</span>
                  <span className="mono">{rule.id}</span>
                  <span className={'c6-alert__sev' + (rule.severity === 'high' ? ' is-high' : rule.severity === 'medium' ? ' is-medium' : '')}>
                    {rule.severity}
                  </span>
                  <span className="muted">{rule.description}</span>
                </div>
              ))}
            </div>

            {!detectEvaluated ? (
              <div className="row">
                <Button onClick={handleEvaluate} disabled={isDone}>
                  {t('c6.ids.evaluateBtn')}
                </Button>
              </div>
            ) : null}

            {detectEvaluated ? (
              <div className="c6-ids__alerts">
                <span className="text-label">{t('c6.ids.alertsTitle')}</span>
                {detectResult.map((alert) => (
                  <div key={alert.id} className="c6-alert">
                    <div className="c6-alert__row">
                      <span className="mono">{alert.timestamp}</span>
                      <span className={'c6-alert__sev' + (alert.severity === 'high' ? ' is-high' : alert.severity === 'medium' ? ' is-medium' : '')}>
                        {alert.severity}
                      </span>
                      <span className="tag tag--neutral">{alert.detectionMethod}</span>
                    </div>
                    <p className="muted">{alert.description}</p>
                    <p className="mono muted">{alert.source} → {alert.destination}</p>
                  </div>
                ))}
                {detectResult.length === 0 ? (
                  <p className="muted">{t('c6.ids.noAlerts')}</p>
                ) : null}
              </div>
            ) : null}
          </>
        ) : null}

        {phase === 'types' ? (
          <>
            <Callout label={t('c6.ids.typesLead')}>
              <p className="muted">{typesDone ? t('c6.ids.typesDone') : DETECTION_SCENARIOS[typesIdx].scenario}</p>
            </Callout>

            {!typesDone ? (
              <div className="row" style={{ gap: 'var(--space-2)' }}>
                <Button
                  onClick={() => handleTypesGuess('HIDS')}
                  disabled={typesGuess !== null || isDone}
                  variant={typesGuess === 'HIDS' ? 'primary' : 'secondary'}
                >
                  HIDS
                </Button>
                <Button
                  onClick={() => handleTypesGuess('NIDS')}
                  disabled={typesGuess !== null || isDone}
                  variant={typesGuess === 'NIDS' ? 'primary' : 'secondary'}
                >
                  NIDS
                </Button>
              </div>
            ) : (
              <Status tone="accent" icon="check">
                {t('c6.ids.typesComplete')}
              </Status>
            )}

            {typesFeedback ? (
              <Status tone={typesGuess === DETECTION_SCENARIOS[typesIdx].correctType ? 'accent' : 'neutral'} icon={typesGuess === DETECTION_SCENARIOS[typesIdx].correctType ? 'check' : 'info'}>
                {typesFeedback}
              </Status>
            ) : null}
          </>
        ) : null}

        {phase === 'methods' ? (
          <>
            <Callout label={t('c6.ids.detectionMethodsTitle')}>
              <p className="muted">{t('c6.ids.methodsLead')}</p>
            </Callout>

            <div className="stack-3">
              {METHODS_EXPLAIN.map((m) => (
                <div key={m.method} className="c6-ids__method">
                  <span className="text-label">{t(m.key)}</span>
                  <p className="muted">{t(m.descKey)}</p>
                </div>
              ))}
            </div>

            <div className="row">
              <Button onClick={handleMethodsDone}>
                {t('c6.common.check')}
              </Button>
            </div>
          </>
        ) : null}

        {phase === 'falsepositive' ? (
          <>
            <Callout label={t('c6.ids.fpLead')}>
              <p className="muted">{fpDone ? t('c6.ids.fpDone') : FALSE_POSITIVE_SCENARIOS[fpIdx].scenario}</p>
            </Callout>

            {!fpDone ? (
              <div className="row" style={{ gap: 'var(--space-2)' }}>
                <Button
                  onClick={() => handleFpGuess(true)}
                  disabled={fpGuess !== null || isDone}
                  variant={fpGuess === true ? 'primary' : 'secondary'}
                >
                  {t('c6.ids.fpYes')}
                </Button>
                <Button
                  onClick={() => handleFpGuess(false)}
                  disabled={fpGuess !== null || isDone}
                  variant={fpGuess === false ? 'primary' : 'secondary'}
                >
                  {t('c6.ids.fpNo')}
                </Button>
              </div>
            ) : (
              <Status tone="accent" icon="check">
                {t('c6.ids.fpComplete')}
              </Status>
            )}

            {fpFeedback ? (
              <Status tone={fpGuess === FALSE_POSITIVE_SCENARIOS[fpIdx].isFalsePositive ? 'accent' : 'neutral'} icon="info">
                {fpFeedback}
              </Status>
            ) : null}
          </>
        ) : null}

        {phase === 'idsvsips' ? (
          <>
            <Callout label={t('c6.ids.ipsLead')}>
              <p className="muted">{t('c6.ids.ipsDesc')}</p>
            </Callout>

            <div className="row" style={{ gap: 'var(--space-2)' }}>
              <Button
                onClick={() => handleIpsToggle(false)}
                variant={!ipsInline && ipsShown ? 'primary' : 'secondary'}
                disabled={isDone || ipsShown}
              >
                {t('c6.ids.passiveLabel')}
              </Button>
              <Button
                onClick={() => handleIpsToggle(true)}
                variant={ipsInline && ipsShown ? 'primary' : 'secondary'}
                disabled={isDone || ipsShown}
              >
                {t('c6.ids.inlineLabel')}
              </Button>
            </div>

            {ipsShown ? (
              <Callout label={ipsInline ? t('c6.ids.ipsLabel') : t('c6.ids.idsLabel')} tone="neutral">
                <p className="muted">{idsVsIpsQuestion(ipsInline).note}</p>
              </Callout>
            ) : null}
          </>
        ) : null}

        {allEng && !isDone ? (
          <div className="row">
            <Button onClick={onComplete}>
              {t('c6.common.continue')}
              <ArrowRight size={16} strokeWidth={1.75} aria-hidden />
            </Button>
          </div>
        ) : null}
      </div>
    </LabFrame>
  )
}

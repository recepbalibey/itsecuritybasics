import { useState } from 'react'
import { ArrowRight, LogIn } from 'lucide-react'
import { LabFrame, Callout } from '../components/LabFrame'
import { Button } from '../../../design-system/Button'
import { Status } from '../../../design-system/Status'
import { EventLog, type LogEntry } from '../../../design-system/EventLog'
import { useClass4Copy } from '../copy'
import { useI18n } from '../../../i18n'
import { mfaOutcome, mfaChoice, type MfaMode, type MfaVector, type MfaOutcome, type MfaDecision } from '../logic/mfa'
import { MFA_MODES, MFA_VECTORS, MFA_SCENARIOS } from '../data'
import type { Lab4Action, Lab4State } from '../types'

interface Props {
  num: number
  isDone: boolean
  state: Lab4State
  dispatch: (a: Lab4Action) => void
  onComplete: () => void
}

export function MfaLab({ num, isDone, state, dispatch, onComplete }: Props) {
  const { t } = useI18n()
  const { labs } = useClass4Copy()
  const lab = labs[num - 1]

  const [mode, setMode] = useState<MfaMode>('sms')
  const [vector, setVector] = useState<MfaVector>('phishing')
  const [outcome, setOutcome] = useState<MfaOutcome | null>(null)

  const [scenarioIdx, setScenarioIdx] = useState(0)
  const [chosen, setChosen] = useState<Record<string, number>>({})
  const [submitted, setSubmitted] = useState<string[]>([])
  const [verdicts, setVerdicts] = useState<MfaDecision[]>([])

  const sc = MFA_SCENARIOS[scenarioIdx]

  const doAttack = () => {
    const r = mfaOutcome(mode, vector)
    setOutcome(r)
  }

  const logs = (o: MfaOutcome): LogEntry[] => [
    { time: '1', level: 'info', message: t('c4.mfa.step.password') + ' , OK' },
    { time: '2', level: o.blocked ? 'warn' : 'alert', message: t('c4.mfa.step.second') + (o.blocked ? ` · ${t('c4.attack.outcome.blocked')}` : ` · ${t('c4.attack.outcome.cracked')}`) },
  ]

  const decide = (optionIdx: number) => {
    const decision = mfaChoice(sc.id, sc.risk, sc.minIndex, optionIdx)
    setChosen((c) => ({ ...c, [sc.id]: optionIdx }))
    setVerdicts((v) => [...v.filter((x) => x.scenarioId !== sc.id), decision])
    if (!submitted.includes(sc.id)) {
      setSubmitted((s) => [...s, sc.id])
      dispatch({ type: 'ADD_MFA', ok: decision.acceptable })
    }
  }

  const nextScenario = () => {
    if (scenarioIdx + 1 < MFA_SCENARIOS.length) {
      setScenarioIdx(scenarioIdx + 1)
    }
  }

  const allDone = outcome !== null && submitted.length >= MFA_SCENARIOS.length
  const showCont = allDone && !isDone

  return (
    <LabFrame kicker={lab.kicker} title={lab.title} guidance={lab.guidance} completed={isDone}>
      <div className="stack-5">
        <Callout label={t('c4.mfa.question')}>
          <p className="muted">{t('c4.mfa.lead')}</p>
        </Callout>

        {/* ---- Phase 1: Toggle + Run ---- */}
        <div className="stack-2">
          <span className="text-label">{t('c4.mfa.modeLabel')}</span>
          <div className="c4-pool">
            {MFA_MODES.map((m) => (
              <button key={m} type="button" className={`c4-pool__item${mode === m ? ' is-taken' : ''}`} onClick={() => { setMode(m); setOutcome(null) }} aria-pressed={mode === m}>
                {t(`c4.mfa.mode.${m}.title`)}
              </button>
            ))}
          </div>
          <p className="muted">{t(`c4.mfa.mode.${mode}.note`)}</p>

          <span className="text-label">{t('c4.mfa.vectorLabel')}</span>
          <div className="c4-pool">
            {MFA_VECTORS.map((v) => (
              <button key={v} type="button" className={`c4-pool__item${vector === v ? ' is-taken' : ''}`} onClick={() => { setVector(v); setOutcome(null) }} aria-pressed={vector === v}>
                {t(`c4.mfa.vector.${v}.title`)}
              </button>
            ))}
          </div>
          <p className="muted">{t(`c4.mfa.vector.${vector}.note`)}</p>

          <div className="row">
            <Button size="sm" onClick={doAttack}>
              <LogIn size={14} strokeWidth={1.75} aria-hidden />
              {t('c4.mfa.attemptBtn')}
            </Button>
          </div>

          {outcome ? (
            <div className="stack-2">
              <EventLog entries={logs(outcome)} emptyLabel="" />
              <Status tone={outcome.blocked ? 'accent' : 'blocked'} icon={outcome.blocked ? 'check' : 'alert'}>
                {outcome.blocked ? t('c4.mfa.attemptResult.blocked') : t('c4.mfa.attemptResult.success')}
              </Status>
            </div>
          ) : null}
        </div>

        {/* ---- Phase 2: Decision game ---- */}
        <div className="c4-divider" />
        <Callout label={t('c4.mfa.decisionTitle')}>
          <p className="muted">{t('c4.mfa.decisionLead')}</p>
        </Callout>

        <div className="stack-2 c2-panel">
          <span className="text-label">{t(`c4.mfa.scenario.${sc.id}.title`)}</span>
          <p className="muted">{t(`c4.mfa.scenario.${sc.id}.blurb`)}</p>

          <div className="c4-pool">
            {MFA_MODES.map((m, i) => (
              <button key={m} type="button" className={`c4-pool__item${chosen[sc.id] === i ? ' is-taken' : ''}`} onClick={() => decide(i)} aria-pressed={chosen[sc.id] === i}>
                {t(`c4.mfa.choice.${m}`)}
              </button>
            ))}
          </div>

          {verdicts.find((v) => v.scenarioId === sc.id) ? (
            <div className="stack-2">
              {(() => {
                const v = verdicts.find((x) => x.scenarioId === sc.id)!
                return (
                  <Status tone={v.acceptable ? (v.klass === 'overkill' ? 'neutral' : 'accent') : 'blocked'} icon={v.acceptable ? 'check' : 'alert'}>
                    {t(`c4.mfa.verdict.${v.klass}`)} , {t(`c4.mfa.note.${v.note}`)}
                  </Status>
                )
              })()}
              {scenarioIdx + 1 < MFA_SCENARIOS.length ? (
                <div className="row">
                  <Button size="sm" onClick={nextScenario}>
                    {t('c4.common.continue')}
                    <ArrowRight size={14} strokeWidth={1.75} aria-hidden />
                  </Button>
                </div>
              ) : null}
            </div>
          ) : null}
        </div>

        {submitted.length >= MFA_SCENARIOS.length ? (
          <Status tone="accent" icon="check">
            {t('c4.mfa.scoreLabel')}: {state.mfaDecisionsCorrect} / {state.mfaDecisionsTotal}
          </Status>
        ) : null}

        {showCont ? (
          <div className="row">
            <Button onClick={onComplete}>
              {t('c4.common.continue')}
              <ArrowRight size={16} strokeWidth={1.75} aria-hidden />
            </Button>
          </div>
        ) : null}
      </div>
    </LabFrame>
  )
}
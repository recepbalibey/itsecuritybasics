import { useState } from 'react'
import { ArrowRight, Play, Network } from 'lucide-react'
import { LabFrame, Callout } from '../components/LabFrame'
import { Button } from '../../../design-system/Button'
import { Status } from '../../../design-system/Status'
import { EventLog, type LogEntry } from '../../../design-system/EventLog'
import { useClass4Copy } from '../copy'
import { useI18n } from '../../../i18n'
import { runAttack, reuseExposure, type AttackResult, type AttackStrategy } from '../logic/attack'
import { STRATEGIES, REUSE_SERVICES, REUSE_BREACHED } from '../data'
import type { Lab4Action, Lab4State } from '../types'

interface Props {
  num: number
  isDone: boolean
  state: Lab4State
  dispatch: (a: Lab4Action) => void
  onComplete: () => void
}

export function Attack({ num, isDone, dispatch, onComplete }: Props) {
  const { t } = useI18n()
  const { labs } = useClass4Copy()
  const lab = labs[num - 1]

  const [result, setResult] = useState<AttackResult | null>(null)
  const [breachId, setBreachId] = useState(REUSE_BREACHED)
  const [exposure, setExposure] = useState<{ user: string; exposed: string[] } | null>(null)

  const attackDone = result !== null

  const doAttack = (strategy: AttackStrategy) => {
    const r = runAttack(strategy)
    setResult(r)
    dispatch({ type: 'ADD_ATTACK' })
  }

  const doReuse = () => {
    const r = reuseExposure(REUSE_SERVICES, breachId)
    setExposure(r)
    dispatch({ type: 'SET_EXPOSURE', count: r.exposed.length })
  }

  const logs = (r: AttackResult): LogEntry[] => {
    const entries: LogEntry[] = r.trials.map((t) => ({
      time: `${t.attempt}`,
      level: 'info' as const,
      message: t.guess,
    }))
    entries.push({
      time: String(r.attempts),
      level: r.found ? 'alert' : 'warn',
      message: r.found ? `${t('c4.attack.matchedLabel')}: ${r.matched}` : t('c4.attack.outcome.blocked'),
    })
    return entries
  }

  const allDone = attackDone && exposure !== null
  const showCont = allDone && !isDone

  return (
    <LabFrame kicker={lab.kicker} title={lab.title} guidance={lab.guidance} completed={isDone}>
      <div className="stack-5">
        <Callout label={t('c4.attack.question')}>
          <p className="muted">{t('c4.attack.lead')}</p>
        </Callout>

        <div className="stack-2">
          <span className="text-label">{t('c4.attack.strategyLabel')}</span>
          <div className="stack-2">
            {STRATEGIES.map((s) => (
              <div key={s.id} className="c2-panel">
                <div className="row" style={{ justifyContent: 'space-between' }}>
                  <div>
                    <span className="text-label">{t(`c4.attack.strategy.${s.id}.title`)}</span>
                    <p className="muted">{t(`c4.attack.strategy.${s.id}.blurb`)}</p>
                  </div>
                  <Button size="sm" onClick={() => doAttack(s.id)}>
                    <Play size={14} strokeWidth={1.75} aria-hidden />
                    {t('c4.attack.runBtn')}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {result ? (
          <div className="stack-2">
            {result.capped ? <p className="muted">{t('c4.attack.capNote')}</p> : null}
            <EventLog entries={logs(result)} emptyLabel="" />
            <Status tone={result.found ? 'blocked' : 'muted'} icon={result.found ? 'alert' : 'info'}>
              {result.found ? t('c4.attack.outcome.cracked') : t('c4.attack.outcome.blocked')}
              {result.found ? ` , ${result.matched}` : ''}
            </Status>
          </div>
        ) : null}

        <div className="c4-divider" />

        <Callout label={t('c4.attack.reuseTitle')}>
          <p className="muted">{t('c4.attack.reuseLead')}</p>
        </Callout>

        <div className="stack-2">
          <label className="field">
            <span className="text-label muted">{t('c4.attack.breachLabel')}</span>
            <select className="input" value={breachId} onChange={(e) => setBreachId(e.target.value)}>
              {REUSE_SERVICES.map((s) => (
                <option key={s.id} value={s.id}>{s.id}</option>
              ))}
            </select>
          </label>
          <div className="row">
            <Button size="sm" onClick={doReuse}>
              <Network size={14} strokeWidth={1.75} aria-hidden />
              {t('c4.attack.runBreach')}
            </Button>
          </div>

          {exposure ? (
            <div className="stack-2">
              <Status tone={exposure.exposed.length > 0 ? 'accent' : 'neutral'} icon={exposure.exposed.length > 0 ? 'alert' : 'check'}>
                {exposure.exposed.length > 0
                  ? t('c4.attack.reuseResult.exposed', { services: exposure.exposed.join(', ') })
                  : t('c4.attack.reuseResult.none')}
              </Status>
              {exposure.exposed.length > 0 ? <p className="muted">{t('c4.attack.safeNote')}</p> : null}
            </div>
          ) : null}
        </div>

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
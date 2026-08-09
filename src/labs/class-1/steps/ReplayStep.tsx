import { useEffect, useState } from 'react'
import { ArrowRight, RotateCcw } from 'lucide-react'
import { StepFrame } from '../components/StepFrame'
import { KillChain } from '../components/KillChain'
import { EventLog, type LogEntry } from '../../../design-system/EventLog'
import { Button } from '../../../design-system/Button'
import { Tag } from '../../../design-system/Status'
import { CONTROL_MAP, KILL_STAGES } from '../data'
import { stoppedAtLabel } from '../engine'
import type { AttackRun, KillStageId, Outcome, StageResult } from '../types'

interface ReplayStepProps {
  run: AttackRun
  onContinue: () => void
  onReplay: () => void
}

const STAGE_ORDER: KillStageId[] = ['recon', 'weaponization', 'delivery', 'exploitation', 'installation', 'c2', 'actions']

const outcomeMeta = (o: Outcome) => {
  switch (o) {
    case 'passed':
      return { label: 'Passed', cls: 'is-pass' }
    case 'blocked':
      return { label: 'Blocked', cls: 'is-block' }
    case 'not-attempted':
      return { label: 'Never attempted', cls: '' }
  }
}

export function ReplayStep({ run, onContinue, onReplay }: ReplayStepProps) {
  const [shown, setShown] = useState(0)
  const [playing, setPlaying] = useState(true)
  const total = run.stages.length

  useEffect(() => {
    setShown(0)
    setPlaying(true)
  }, [run])

  useEffect(() => {
    if (!playing) return
    if (shown >= total) {
      const t = setTimeout(() => setPlaying(false), 350)
      return () => clearTimeout(t)
    }
    const t = setTimeout(() => setShown((s) => s + 1), 850)
    return () => clearTimeout(t)
  }, [playing, shown, total])

  const visible = run.stages.slice(0, shown)
  const finished = !playing && shown >= total

  const chainStates: Partial<Record<KillStageId, 'done' | 'current' | 'blocked' | 'future'>> = {}
  STAGE_ORDER.forEach((stage, i) => {
    const res: StageResult | undefined = visible.find((v) => v.stage === stage)
    if (!res) return
    if (res.outcome === 'blocked') chainStates[stage] = 'blocked'
    else if (res.outcome === 'passed') chainStates[stage] = 'done'
    else if (i === visible.length - 1) chainStates[stage] = 'current'
    else chainStates[stage] = 'future'
  })
  const lastVisibleStage = visible[visible.length - 1]
  const isLastBlocked = lastVisibleStage?.outcome === 'blocked'
  if (lastVisibleStage && !isLastBlocked) {
    chainStates[lastVisibleStage.stage] = 'current'
  }

  const events: LogEntry[] = run.events.slice(0, Math.min(shown, run.events.length)).map((e) => ({
    time: e.time,
    level: e.level,
    message: e.message,
  }))

  const verdict = finished
    ? run.stoppedAt
      ? {
          headline: 'Attack stopped',
          detail:
            run.stages.find((s) => s.stage === run.stoppedAt)?.note ??
            `${stoppedAtLabel(run)} blocked the attack.`,
        }
      : {
          headline: 'Attack continued',
          detail: 'The attacker reached the objective. Persistence, command & control and the goal all succeeded.',
        }
    : null

  return (
    <StepFrame
      kicker="Step 07 · Run the attack again"
      phase="defender"
      title="Same attack. Your defenses."
      guidance="The identical attack restarts. Watch it meet each of your controls in order."
      footer={
        <div className="row step-footer">
          {finished ? (
            <>
              <Button onClick={onContinue}>
                Continue
                <ArrowRight size={16} strokeWidth={1.75} aria-hidden />
              </Button>
              <Button variant="ghost" onClick={onReplay}>
                <RotateCcw size={15} strokeWidth={1.75} aria-hidden />
                Replay
              </Button>
            </>
          ) : null}
        </div>
      }
    >
      <div className="replay">
        <div className="replay__chain panel panel--inset">
          <span className="text-label muted">Kill chain</span>
          <KillChain states={chainStates} compact />
        </div>

        <div className="replay__main stack-3">
          <div className="replay__flow">
            {visible.length === 0 ? (
              <span className="muted">Starting the simulation...</span>
            ) : null}
            {visible.map((s, i) => {
              const meta = outcomeMeta(s.outcome)
              const control = s.cause ? CONTROL_MAP[s.cause] : null
              return (
                <div key={i} className={`replay__step step-enter ${meta.cls}`}>
                  <span className="replay__idx">{String(i + 1).padStart(2, '0')}</span>
                  <span className="replay__stage">
                    <span className="replay__stage-name">
                      {KILL_STAGES.find((ks) => ks.id === s.stage)?.label}
                    </span>
                    <span className="replay__note muted">{s.note}</span>
                  </span>
                  <span className="replay__outcome">
                    {s.outcome !== 'not-attempted' ? (
                      <Tag tone={s.outcome === 'blocked' ? 'compromised' : 'protected'}>{meta.label}</Tag>
                    ) : null}
                    {control ? <Tag tone="accent">{control.name}</Tag> : null}
                  </span>
                </div>
              )
            })}
          </div>

          {verdict ? (
            <div className={`verdict${run.stoppedAt ? ' verdict--stop' : ' verdict--reach'}`}>
              <span className="text-label muted">Result</span>
              <p className="text-section">{verdict.headline}</p>
              <p className={run.stoppedAt ? '' : 'muted'}>{verdict.detail}</p>
              {run.stoppedAt ? (
                <p className="muted" style={{ fontSize: 13 }}>
                  {stoppedAtLabel(run)}, {events[events.length - 1]?.time ?? 'end'} · controls that
                  stopped it are listed beside the stage.
                </p>
              ) : null}
            </div>
          ) : null}
        </div>

        <div className="replay__log">
          <span className="text-label muted">Security event log</span>
          <EventLog entries={events} emptyLabel="No events yet. The attack is starting." />
        </div>
      </div>
    </StepFrame>
  )
}
import { useEffect, useState } from 'react'
import { ArrowRight, RotateCcw } from 'lucide-react'
import { StepFrame } from '../components/StepFrame'
import { KillChain } from '../components/KillChain'
import { EventLog, type LogEntry } from '../../../design-system/EventLog'
import { Button } from '../../../design-system/Button'
import { Tag } from '../../../design-system/Status'
import { stoppedAtKey } from '../engine'
import { useI18n } from '../../../i18n'
import { useLabCopy } from '../copy'
import type { AttackRun, KillStageId, Outcome, StageResult } from '../types'

interface ReplayStepProps {
  run: AttackRun
  onContinue: () => void
  onReplay: () => void
}

const STAGE_ORDER: KillStageId[] = ['recon', 'weaponization', 'delivery', 'exploitation', 'installation', 'c2', 'actions']

export function ReplayStep({ run, onContinue, onReplay }: ReplayStepProps) {
  const { t } = useI18n()
  const { stagesById, controlById } = useLabCopy()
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
      const tt = setTimeout(() => setPlaying(false), 350)
      return () => clearTimeout(tt)
    }
    const tt = setTimeout(() => setShown((s) => s + 1), 850)
    return () => clearTimeout(tt)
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
    message: t(e.message),
  }))

  const verdict = finished
    ? run.stoppedAt
      ? {
          headline: t('steps.replay.attackStopped'),
          detail:
            run.stages.find((s) => s.stage === run.stoppedAt)?.note ??
            t('steps.replay.attackStoppedDetail', { where: t(stoppedAtKey(run)) }),
        }
      : {
          headline: t('steps.replay.attackContinued'),
          detail: t('steps.replay.attackReached'),
        }
    : null

  return (
    <StepFrame
      kicker={t('steps.replay.kicker')}
      phase="defender"
      title={t('steps.replay.title')}
      guidance={t('steps.replay.guidance')}
      footer={
        <div className="row step-footer">
          {finished ? (
            <>
              <Button onClick={onContinue}>
                {t('common.continue')}
                <ArrowRight size={16} strokeWidth={1.75} aria-hidden />
              </Button>
              <Button variant="ghost" onClick={onReplay}>
                <RotateCcw size={15} strokeWidth={1.75} aria-hidden />
                {t('common.replay')}
              </Button>
            </>
          ) : null}
        </div>
      }
    >
      <div className="replay">
        <div className="replay__chain panel panel--inset">
          <span className="text-label muted">{t('steps.replay.chainLabel')}</span>
          <KillChain states={chainStates} compact />
        </div>

        <div className="replay__main stack-3">
          <div className="replay__flow">
            {visible.length === 0 ? (
              <span className="muted">{t('steps.replay.starting')}</span>
            ) : null}
            {visible.map((s, i) => {
              const meta = outcomeMeta(s.outcome, t)
              const control = s.cause ? controlById[s.cause] : null
              return (
                <div key={i} className={`replay__step step-enter ${meta.cls}`}>
                  <span className="replay__idx">{String(i + 1).padStart(2, '0')}</span>
                  <span className="replay__stage">
                    <span className="replay__stage-name">{stagesById[s.stage]?.label}</span>
                    <span className="replay__note muted">{s.note ? t(s.note) : ''}</span>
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
              <span className="text-label muted">{t('steps.replay.result')}</span>
              <p className="text-section">{verdict.headline}</p>
              <p className={run.stoppedAt ? '' : 'muted'}>{verdict.detail}</p>
              {run.stoppedAt ? (
                <p className="muted" style={{ fontSize: 'var(--text-label)' }}>
                  {t('steps.replay.stoppedAtNote', {
                    where: t(stoppedAtKey(run)),
                    time: events[events.length - 1]?.time ?? 'end',
                  })}
                </p>
              ) : null}
            </div>
          ) : null}
        </div>

        <div className="replay__log">
          <span className="text-label muted">{t('steps.replay.logLabel')}</span>
          <EventLog entries={events} emptyLabel={t('steps.replay.emptyLog')} />
        </div>
      </div>
    </StepFrame>
  )
}

type TFunc = (k: string, v?: Record<string, string | number>) => string

const outcomeMeta = (o: Outcome, t: TFunc): { label: string; cls: string } => {
  switch (o) {
    case 'passed':
      return { label: t('steps.replay.passed'), cls: 'is-pass' }
    case 'blocked':
      return { label: t('steps.replay.blocked'), cls: 'is-block' }
    case 'not-attempted':
      return { label: t('steps.replay.neverAttempted'), cls: '' }
  }
}
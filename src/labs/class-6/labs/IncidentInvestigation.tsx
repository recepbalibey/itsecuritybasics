import { useState } from 'react'
import { ArrowRight, ArrowUp, ArrowDown } from 'lucide-react'
import { LabFrame, Callout } from '../components/LabFrame'
import { Button } from '../../../design-system/Button'
import { Status } from '../../../design-system/Status'
import { useClass6Copy } from '../copy'
import { useI18n } from '../../../i18n'
import { correlate, timelineOrder } from '../logic/siem'
import { INCIDENT_SIEM_EVENTS, INCIDENT_TIMELINE } from '../data'
import type { Lab6Action, Lab6State } from '../types'

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

interface TimelineItem { id: string; time: string; label: string }

interface Props {
  num: number
  isDone: boolean
  state: Lab6State
  dispatch: (a: Lab6Action) => void
  onComplete: () => void
}

export function IncidentInvestigation({ num, isDone, dispatch, onComplete }: Props) {
  const { t } = useI18n()
  const { labs } = useClass6Copy()
  const lab = labs[num - 1]

  const [phase, setPhase] = useState<'evidence' | 'siem' | 'timeline'>('evidence')

  const [understood, setUnderstood] = useState<Set<number>>(new Set())
  const [correlated, setCorrelated] = useState(false)
  const [corrResults, setCorrResults] = useState<ReturnType<typeof correlate> | null>(null)

  const [timelineItems, setTimelineItems] = useState<TimelineItem[]>(() => shuffle(INCIDENT_TIMELINE))
  const [timelineChecked, setTimelineChecked] = useState(false)
  const [timelineCorrect, setTimelineCorrect] = useState<boolean | null>(null)

  const allEvidence = understood.size === INCIDENT_SIEM_EVENTS.length
  const allEng = allEvidence && correlated && timelineChecked

  const toggleUnderstood = (idx: number) => {
    if (isDone) return
    setUnderstood((prev) => {
      const next = new Set(prev)
      if (next.has(idx)) next.delete(idx)
      else next.add(idx)
      return next
    })
  }

  const handleCorrelate = () => {
    const results = correlate(INCIDENT_SIEM_EVENTS)
    setCorrResults(results)
    setCorrelated(true)
  }

  const moveTimelineItem = (index: number, dir: 'up' | 'down') => {
    if (timelineChecked || isDone) return
    const next = [...timelineItems]
    const target = dir === 'up' ? index - 1 : index + 1
    if (target < 0 || target >= next.length) return
    ;[next[index], next[target]] = [next[target], next[index]]
    setTimelineItems(next)
  }

  const handleCheckTimeline = () => {
    const expected = timelineOrder([...INCIDENT_TIMELINE])
    const current = timelineItems.map((e) => e.id)
    const ok = expected.every((id, i) => id === current[i])
    setTimelineCorrect(ok)
    setTimelineChecked(true)
    dispatch({ type: 'ADD_INCIDENT', ok })
  }

  return (
    <LabFrame kicker={lab.kicker} title={lab.title} guidance={lab.guidance} completed={isDone}>
      <div className="stack-5">
        <div className="c4-modes" role="tablist" aria-label="Investigation phases">
          <button
            type="button"
            role="tab"
            aria-selected={phase === 'evidence'}
            className={`c4-modes__btn${phase === 'evidence' ? ' is-active' : ''}`}
            onClick={() => setPhase('evidence')}
          >
            {t('c6.investigate.evidenceLabel')}{allEvidence ? ' ✓' : ''}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={phase === 'siem'}
            className={`c4-modes__btn${phase === 'siem' ? ' is-active' : ''}`}
            onClick={() => setPhase('siem')}
          >
            {t('c6.investigate.siemLabel')}{correlated ? ' ✓' : ''}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={phase === 'timeline'}
            className={`c4-modes__btn${phase === 'timeline' ? ' is-active' : ''}`}
            onClick={() => setPhase('timeline')}
          >
            {t('c6.investigate.timelineLabel')}{timelineChecked ? ' ✓' : ''}
          </button>
        </div>

        {phase === 'evidence' ? (
          <>
            <Callout label={t('c6.investigate.evidenceLead')}>
              <p className="muted">{t('c6.investigate.evidenceDesc')}</p>
            </Callout>

            <div className="stack-3">
              {INCIDENT_SIEM_EVENTS.map((evt, i) => (
                <div key={i} className="c6-evidence__panel">
                  <div className="c6-evidence__head">
                    <span className={'tag' + (evt.type === 'firewall' ? ' tag--neutral' : evt.type === 'ids' ? ' tag--accent' : '')}>
                      {evt.source}
                    </span>
                    <span className="mono muted">{evt.timestamp}</span>
                  </div>
                  <p className="muted">{evt.detail}</p>
                  <p className="mono muted">{t('c6.investigate.sourceIP')}: {evt.sourceIP}</p>
                  <label className="c5-evidence__item" style={{ marginTop: 'var(--space-2)' }}>
                    <input
                      type="checkbox"
                      checked={understood.has(i)}
                      onChange={() => toggleUnderstood(i)}
                      disabled={isDone}
                    />
                    <span className="muted">{t('c6.investigate.understood')}</span>
                  </label>
                </div>
              ))}
            </div>

            {allEvidence ? (
              <Status tone="accent" icon="check">
                {t('c6.investigate.evidenceDone')}
              </Status>
            ) : (
              <span className="muted">
                {t('c6.investigate.evidenceProgress', { n: understood.size, total: INCIDENT_SIEM_EVENTS.length })}
              </span>
            )}
          </>
        ) : null}

        {phase === 'siem' ? (
          <>
            <Callout label={t('c6.investigate.siemLead')}>
              <p className="muted">{t('c6.investigate.siemDesc')}</p>
            </Callout>

            {!correlated ? (
              <div className="row">
                <Button onClick={handleCorrelate} disabled={isDone}>
                  {t('c6.investigate.correlateBtn')}
                </Button>
              </div>
            ) : null}

            {corrResults ? (
              <div className="stack-3">
                {corrResults.length > 0 ? (
                  corrResults.map((corr) => (
                    <div key={corr.id} className="c6-evidence__panel">
                      <span className="text-label">{corr.description}</span>
                      <p className="muted">{corr.explanation}</p>
                      <span className="tag tag--neutral">{t('c6.investigate.confidence')}: {corr.confidence}</span>
                    </div>
                  ))
                ) : (
                  <Status tone="neutral" icon="info">
                    {t('c6.investigate.noCorrelations')}
                  </Status>
                )}
              </div>
            ) : null}
          </>
        ) : null}

        {phase === 'timeline' ? (
          <>
            <Callout label={t('c6.investigate.timelineLead')}>
              <p className="muted">{t('c6.investigate.timelineDesc')}</p>
            </Callout>

            <div className="c6-timeline">
              {timelineItems.map((item, i) => (
                <div key={item.id} className="c6-timeline__item">
                  <span className="mono muted" style={{ width: 80 }}>{item.time}</span>
                  <span className="text-label" style={{ flex: 1 }}>{item.label}</span>
                  <div className="row">
                    <button
                      type="button"
                      className="iconbtn"
                      onClick={() => moveTimelineItem(i, 'up')}
                      disabled={timelineChecked || isDone || i === 0}
                      aria-label={t('c6.investigate.moveUp')}
                    >
                      <ArrowUp size={14} strokeWidth={1.5} />
                    </button>
                    <button
                      type="button"
                      className="iconbtn"
                      onClick={() => moveTimelineItem(i, 'down')}
                      disabled={timelineChecked || isDone || i === timelineItems.length - 1}
                      aria-label={t('c6.investigate.moveDown')}
                    >
                      <ArrowDown size={14} strokeWidth={1.5} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {!timelineChecked ? (
              <div className="row">
                <Button onClick={handleCheckTimeline} disabled={isDone}>
                  {t('c6.investigate.checkTimelineBtn')}
                </Button>
              </div>
            ) : timelineCorrect ? (
              <Status tone="accent" icon="check">
                {t('c6.investigate.timelineCorrect')}
              </Status>
            ) : (
              <Status tone="neutral" icon="info">
                {t('c6.investigate.timelineIncorrect')}
              </Status>
            )}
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

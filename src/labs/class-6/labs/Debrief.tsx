import { useState } from 'react'
import { ArrowRight, CheckCircle2 } from 'lucide-react'
import { LabFrame, Callout } from '../components/LabFrame'
import { Button } from '../../../design-system/Button'
import { Status } from '../../../design-system/Status'
import { useClass6Copy } from '../copy'
import { useI18n } from '../../../i18n'
import { awardScore } from '../state'
import { DEFENSE_OPTIONS, REFLECTION_QUESTIONS } from '../data'
import type { Lab6Action, Lab6State } from '../types'

interface Props {
  num: number
  isDone: boolean
  state: Lab6State
  dispatch: (a: Lab6Action) => void
  onComplete: () => void
  onExit: () => void
}

export function Debrief({ num, isDone, state, dispatch, onComplete, onExit }: Props) {
  const { t } = useI18n()
  const { labs } = useClass6Copy()
  const lab = labs[num - 1]

  const [reflections, setReflections] = useState<Record<string, string>>({})
  const [reflectionsSubmitted, setReflectionsSubmitted] = useState(false)
  const [defPicks, setDefPicks] = useState<string[]>([])
  const [defEvaluated, setDefEvaluated] = useState(false)

  const totalScore = awardScore(state)

  const scoreRows = [
    { label: t('c6.debrief.packetsLabel'), value: state.packetsCorrect, max: Math.max(1, state.packetsTotal) },
    { label: t('c6.debrief.rulesLabel'), value: state.rulesCorrect, max: Math.max(1, state.rulesTotal) },
    { label: t('c6.debrief.orderingLabel'), value: state.orderingCorrect, max: Math.max(1, state.orderingTotal) },
    { label: t('c6.debrief.statefulLabel'), value: state.statefulCorrect, max: Math.max(1, state.statefulTotal) },
    { label: t('c6.debrief.dmzLabel'), value: state.dmzCorrect, max: Math.max(1, state.dmzTotal) },
    { label: t('c6.debrief.idsLabel'), value: state.idsCorrect, max: Math.max(1, state.idsTotal) },
    { label: t('c6.debrief.incidentLabel'), value: state.incidentCorrect, max: Math.max(1, state.incidentTotal) },
    { label: t('c6.debrief.challengeLabel'), value: state.challengeScore, max: Math.max(1, state.challengeMax) },
    { label: t('c6.debrief.defenseLabel'), value: state.defenseScore, max: Math.max(1, state.defenseMax) },
  ]

  const handleReflectionChange = (id: string, value: string) => {
    setReflections((prev) => ({ ...prev, [id]: value }))
  }

  const handleSubmitReflections = () => {
    setReflectionsSubmitted(true)
    dispatch({ type: 'ADD_RULE', ok: true })
  }

  const toggleDef = (id: string) => {
    if (defEvaluated || isDone) return
    setDefPicks((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id)
      return [...prev, id]
    })
  }

  const handleDefEvaluate = () => {
    setDefEvaluated(true)
    dispatch({ type: 'SET_DEFENSE', score: defPicks.length, max: 3 })
  }

  return (
    <LabFrame kicker={lab.kicker} title={lab.title} guidance={lab.guidance} completed={isDone}>
      <div className="stack-5">
        <Callout label={t('c6.debrief.question')} tone="accent">
          <p className="muted">{t('c6.debrief.takeawayLead')}</p>
        </Callout>

        <div className="c5-takeaway">
          {[1, 2, 3, 4, 5].map((n) => (
            <div key={n} className="c5-takeaway__item">
              <span className="c5-takeaway__num">{n}</span>
              <span className="text-label">
                {t(`c6.debrief.takeaways.t${n}`)}
              </span>
            </div>
          ))}
        </div>

        <div className="c2-panel">
          <span className="text-label">{t('c6.debrief.scoreTitle')}</span>
          <p className="muted">{t('c6.debrief.scoreLead')}</p>

          <div className="c5-score" style={{ marginTop: 'var(--space-3)' }}>
            {scoreRows.map((row, i) => (
              <div key={i} className="c5-score__row">
                <span className="c5-score__label">{row.label}</span>
                <span className="c5-score__val">
                  {row.value}/{row.max}
                </span>
              </div>
            ))}
            <hr style={{ border: 0, borderTop: '1px solid var(--color-border)' }} />
            <div className="c5-score__row">
              <span className="text-label">{t('c6.debrief.totalScore')}</span>
              <span className="c5-score__val">
                {totalScore}/{100}
              </span>
            </div>
          </div>
        </div>

        <Callout label={t('c6.debrief.firewallLimits.title')} tone="neutral">
          <div className="stack-2">
            {[0, 1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="c6-mission__chain-row">
                <span className="c6-mission__chain-num">{n + 1}</span>
                <span className="text-label">{t(`c6.debrief.firewallLimits.${n}`)}</span>
              </div>
            ))}
          </div>
        </Callout>

        <div className="c2-panel">
          <span className="text-label">{t('c6.debrief.defenseTitle')}</span>
          <p className="muted">{t('c6.debrief.defenseLead')}</p>

          <div className="row" style={{ gap: 'var(--space-2)', flexWrap: 'wrap', marginTop: 'var(--space-2)' }}>
            {DEFENSE_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                className={'c5-control' + (defPicks.includes(opt.id) ? ' is-active' : '')}
                onClick={() => toggleDef(opt.id)}
                disabled={defEvaluated || isDone}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <span className="muted" style={{ display: 'block', marginTop: 'var(--space-2)' }}>
            {t('c6.debrief.defensePicked', { n: defPicks.length })}
          </span>

          {!defEvaluated ? (
            <div className="row" style={{ marginTop: 'var(--space-2)' }}>
              <Button onClick={handleDefEvaluate} disabled={defPicks.length !== 3 || isDone}>
                {t('c6.debrief.defenseEvaluate')}
              </Button>
            </div>
          ) : (
            <div className="stack-2" style={{ marginTop: 'var(--space-2)' }}>
              <Status tone="accent" icon="check">
                {t('c6.debrief.defenseChoice')}
              </Status>
              <p className="muted">{t('c6.debrief.defenseFeedback')}</p>
            </div>
          )}
        </div>

        <div className="c2-panel">
          <span className="text-label">{t('c6.debrief.reflectionTitle')}</span>
          <p className="muted">{t('c6.debrief.reflectionLead')}</p>

          <div className="c5-reflect" style={{ marginTop: 'var(--space-3)' }}>
            {REFLECTION_QUESTIONS.map((q) => (
              <div key={q.id} className="c5-reflect__q">
                <span className="text-label">
                  {t(`c6.debrief.reflectionQ.${q.id}`)}
                </span>
                <textarea
                  value={reflections[q.id] || ''}
                  onChange={(e) => handleReflectionChange(q.id, e.target.value)}
                  placeholder={t(`c6.debrief.reflectionQ.${q.id}`)}
                  disabled={reflectionsSubmitted}
                />
              </div>
            ))}
          </div>

          {!reflectionsSubmitted ? (
            <div className="row" style={{ marginTop: 'var(--space-3)' }}>
              <Button onClick={handleSubmitReflections}>
                {t('c6.debrief.submitReflections')}
              </Button>
            </div>
          ) : (
            <div style={{ marginTop: 'var(--space-3)' }}>
              <Status tone="accent" icon="check">
                {t('c6.debrief.completeTitle')}
              </Status>
            </div>
          )}
        </div>

        {reflectionsSubmitted ? (
          <div className="c2-panel">
            <span className="text-section">
              <CheckCircle2 size={20} strokeWidth={1.75} aria-hidden style={{ marginRight: 'var(--space-2)' }} />
              {t('c6.debrief.completeTitle')}
            </span>
            <p className="muted">{t('c6.debrief.completeLead')}</p>
            <Status tone="accent" icon="check">
              {t('c6.debrief.completeScore', { score: totalScore, max: 100 })}
            </Status>

            <div className="row" style={{ marginTop: 'var(--space-3)', gap: 'var(--space-3)' }}>
              <Button onClick={onComplete}>
                {t('c6.debrief.finishLabel')}
              </Button>
              <Button variant="secondary" onClick={onExit}>
                {t('c6.debrief.exitCta')}
                <ArrowRight size={16} strokeWidth={1.75} aria-hidden />
              </Button>
            </div>
          </div>
        ) : null}
      </div>
    </LabFrame>
  )
}

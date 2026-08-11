import { useState } from 'react'
import { ArrowRight, Shield, AlertTriangle } from 'lucide-react'
import { LabFrame, Callout } from '../components/LabFrame'
import { Button } from '../../../design-system/Button'
import { Status } from '../../../design-system/Status'
import { useClass5Copy } from '../copy'
import { useI18n } from '../../../i18n'
import { evaluateDefense } from '../logic/defense'
import { MANIPULATIONS } from '../logic/social'
import { DEFENSE_OPTIONS } from '../data'
import type { Lab5Action, Lab5State } from '../types'

const EARLY_IDS = ['email-filtering', 'awareness', 'mfa', 'web-filtering']
const MID_IDS = ['endpoint-protection', 'app-allowlist', 'least-privilege', 'edr']
const LATE_IDS = ['network-segmentation', 'backup', 'dlp', 'incident-response']

type Phase = 1 | 2 | 3

interface Props {
  num: number
  isDone: boolean
  state: Lab5State
  dispatch: (a: Lab5Action) => void
  onComplete: () => void
}

export function DefenseBuilder({ num, isDone, dispatch, onComplete }: Props) {
  const { t } = useI18n()
  const { labs } = useClass5Copy()
  const lab = labs[num - 1]

  const [phase, setPhase] = useState<Phase>(1)
  const [selected, setSelected] = useState<string[]>([])
  const [evalResult, setEvalResult] = useState<ReturnType<typeof evaluateDefense> | null>(null)
  const [engaged, setEngaged] = useState<Record<Phase, boolean>>({ 1: false, 2: false, 3: false })
  const [manipChecked, setManipChecked] = useState<Set<string>>(new Set())

  const allEngaged = engaged[1] && engaged[2] && engaged[3]

  const toggleControl = (id: string) => {
    if (evalResult) return
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    )
  }

  const handleEvaluate = () => {
    const result = evaluateDefense(selected)
    setEvalResult(result)
    dispatch({ type: 'SET_DEFENSE', score: result.score, max: result.maxScore })
    setEngaged((prev) => ({ ...prev, 1: true }))
  }

  const markPhase2 = () => {
    setEngaged((prev) => ({ ...prev, 2: true }))
  }

  const toggleManip = (type: string) => {
    setManipChecked((prev) => {
      const next = new Set(prev)
      if (next.has(type)) next.delete(type)
      else next.add(type)
      if (next.size >= 3) {
        setEngaged((e) => ({ ...e, 3: true }))
      }
      return next
    })
  }

  return (
    <LabFrame kicker={lab.kicker} title={lab.title} guidance={lab.guidance} completed={isDone}>
      <div className="stack-5">
        <div className="c4-modes" role="tablist" aria-label="Defense phases">
          {([1, 2, 3] as Phase[]).map((p) => (
            <button
              key={p}
              type="button"
              role="tab"
              aria-selected={phase === p}
              className={`c4-modes__btn${phase === p ? ' is-active' : ''}`}
              onClick={() => setPhase(p)}
            >
              {t(`c5.defend.phase.${p}`)}{engaged[p] ? ' ✓' : ''}
            </button>
          ))}
        </div>

        {phase === 1 && (
          <Phase1
            t={t}
            selected={selected}
            evalResult={evalResult}
            onToggle={toggleControl}
            onEvaluate={handleEvaluate}
          />
        )}

        {phase === 2 && <Phase2 t={t} onEngage={markPhase2} />}

        {phase === 3 && (
          <Phase3
            t={t}
            checked={manipChecked}
            onToggle={toggleManip}
          />
        )}

        {allEngaged && !isDone ? (
          <div className="row">
            <Button onClick={onComplete}>
              {t('c5.common.continue')}
              <ArrowRight size={16} strokeWidth={1.75} aria-hidden />
            </Button>
          </div>
        ) : null}
      </div>
    </LabFrame>
  )
}

function Phase1({
  t,
  selected,
  evalResult,
  onToggle,
  onEvaluate,
}: {
  t: (k: string, v?: Record<string, string | number>) => string
  selected: string[]
  evalResult: ReturnType<typeof evaluateDefense> | null
  onToggle: (id: string) => void
  onEvaluate: () => void
}) {
  const renderPills = (ids: string[]) =>
    ids.map((id) => {
      const opt = DEFENSE_OPTIONS.find((o) => o.id === id)
      return (
        <button
          key={id}
          type="button"
          className={`c5-control${selected.includes(id) ? ' is-active' : ''}`}
          onClick={() => onToggle(id)}
          disabled={evalResult !== null}
        >
          {opt ? t(`c5.defend.controls.${opt.id}`) : id}
        </button>
      )
    })

  return (
    <>
      <Callout label={t('c5.defend.question')} tone="accent">
        <p className="muted">{t('c5.defend.lead')}</p>
      </Callout>

      <div className="c5-defense">
        <div className="c5-defense__layer">
          <span className="c5-defense__band">{t('c5.defend.earlyLabel')}</span>
          <div className="row" style={{ gap: 'var(--space-2)', flexWrap: 'wrap' }}>
            {renderPills(EARLY_IDS)}
          </div>
        </div>
        <div className="c5-defense__layer">
          <span className="c5-defense__band">{t('c5.defend.midLabel')}</span>
          <div className="row" style={{ gap: 'var(--space-2)', flexWrap: 'wrap' }}>
            {renderPills(MID_IDS)}
          </div>
        </div>
        <div className="c5-defense__layer">
          <span className="c5-defense__band">{t('c5.defend.lateLabel')}</span>
          <div className="row" style={{ gap: 'var(--space-2)', flexWrap: 'wrap' }}>
            {renderPills(LATE_IDS)}
          </div>
        </div>
      </div>

      <div className="row">
        <span className="text-label">
          {t('c5.defend.selectedCount', { n: selected.length })}
        </span>
      </div>

      {evalResult ? (
        <Status tone="accent" icon="check">
          {t('c5.defend.defenseScore', { n: evalResult.score })} ({evalResult.score}/{evalResult.maxScore})
        </Status>
      ) : (
        <div className="row">
          <Button onClick={onEvaluate} disabled={selected.length === 0}>
            <Shield size={16} strokeWidth={1.75} aria-hidden />
            {t('c5.common.check')}
          </Button>
        </div>
      )}
    </>
  )
}

function Phase2({
  t,
  onEngage,
}: {
  t: (k: string, v?: Record<string, string | number>) => string
  onEngage: () => void
}) {
  const seExamples = ['Phishing', 'Pretexting', 'Vishing', 'Baiting']
  const mwExamples = ['Ransomware', 'Trojan', 'Botnet', 'Rootkit']

  return (
    <>
      <Callout label={t('c5.defend.splitTitle')} tone="neutral">
        <p className="muted">{t('c5.defend.splitLead')}</p>
      </Callout>

      <div className="c5-split">
        <div className="c5-split__col">
          <span className="text-label">{t('c5.defend.seLabel')}</span>
          <p className="muted">{t('c5.defend.seDesc')}</p>
          <div className="stack-2">
            {seExamples.map((ex) => (
              <span key={ex} className="text-label">
                <AlertTriangle size={12} strokeWidth={1.5} aria-hidden style={{ marginRight: 6 }} />
                {ex}
              </span>
            ))}
          </div>
        </div>

        <div className="c5-split__arrow">
          <ArrowRight size={24} strokeWidth={1.75} aria-hidden />
          <span className="text-label muted">{t('c5.chain.stage.social')}</span>
        </div>

        <div className="c5-split__col">
          <span className="text-label">{t('c5.defend.mwLabel')}</span>
          <p className="muted">{t('c5.defend.mwDesc')}</p>
          <div className="stack-2">
            {mwExamples.map((ex) => (
              <span key={ex} className="text-label">
                <AlertTriangle size={12} strokeWidth={1.5} aria-hidden style={{ marginRight: 6 }} />
                {ex}
              </span>
            ))}
          </div>
        </div>
      </div>

      <p className="muted" style={{ textAlign: 'center' }}>
        {t('c5.defend.togetherDesc')}
      </p>
      <p className="text-label" style={{ textAlign: 'center' }}>
        {t('c5.defend.togetherLabel')}
      </p>

      <div className="row">
        <Button onClick={onEngage}>
          {t('c5.common.check')}
        </Button>
      </div>
    </>
  )
}

function Phase3({
  t,
  checked,
  onToggle,
}: {
  t: (k: string, v?: Record<string, string | number>) => string
  checked: Set<string>
  onToggle: (type: string) => void
}) {
  return (
    <>
      <Callout label={t('c5.human.question')} tone="accent">
        <p className="muted">{t('c5.human.lead')}</p>
      </Callout>

      <div className="stack-3">
        {MANIPULATIONS.map((m) => (
          <label key={m.type} className="c5-evidence__item">
            <input
              type="checkbox"
              checked={checked.has(m.type)}
              onChange={() => onToggle(m.type)}
            />
            <div>
              <span className="text-label">{t(`c5.human.manipulation.${m.type}.title`)}</span>
              <p className="muted" style={{ margin: 0, fontSize: 12 }}>
                {t(`c5.human.manipulation.${m.type}.description`)}
              </p>
            </div>
          </label>
        ))}
      </div>

      <span className="text-label muted">
        {t('c5.defend.selectedCount', { n: checked.size })} ({Math.min(checked.size, 3)}/3 {t('c5.phish.correct')})
      </span>
    </>
  )
}

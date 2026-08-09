import { Check, RotateCcw, Lock } from 'lucide-react'
import { SECURITY_BUDGET } from '../data'
import { computeCost } from '../state'
import { useI18n } from '../../../i18n'
import { useLabCopy } from '../copy'
import type { ControlId } from '../types'

const PIPELINE = ['internet', 'email', 'employee', 'network', 'server', 'database'] as const

interface DefenseBuilderProps {
  enabled: ControlId[]
  onToggle: (id: ControlId) => void
  onReset: () => void
}

export function DefenseBuilder({ enabled, onToggle, onReset }: DefenseBuilderProps) {
  const { t } = useI18n()
  const { controls, placements } = useLabCopy()
  const costMap = Object.fromEntries(controls.map((c) => [c.id, c.cost])) as Record<ControlId, number>
  const spent = computeCost(enabled, costMap)
  const remaining = SECURITY_BUDGET - spent

  return (
    <div className="stack-5">
      <div className="defhead">
        <div className="defhead__identity">
          <span className="text-label muted">{t('labData.terms.budget')}</span>
          <span className="text-mono accent-text defhead__budget">{t('labData.terms.budgetUnit', { n: SECURITY_BUDGET })}</span>
          <span className="muted">{t('steps.defend.costNoteShort')}</span>
        </div>
        <div className="defhead__meter" aria-label={t('steps.defend.budgetAria', { remaining })}>
          <span className="text-label muted">{t('labData.terms.remaining')}</span>
          <span className={`text-mono defhead__remaining${remaining < 25 ? ' is-low' : ''}`}>
            {remaining}
          </span>
        </div>
        <button type="button" className="iconbtn" onClick={onReset} aria-label={t('steps.defend.clearAll')} disabled={enabled.length === 0}>
          <RotateCcw size={16} strokeWidth={1.5} />
        </button>
      </div>

      <div className="pipeline" aria-label="Where your defenses sit">
        {PIPELINE.map((placement, i) => {
          const controlsHere = controls.filter((c) => c.placement === placement)
          const enabledHere = controlsHere.filter((c) => enabled.includes(c.id))
          return (
            <div key={placement} className="pipeline__layer">
              {i > 0 ? <span className="pipeline__line" aria-hidden /> : null}
              <div className="pipeline__row">
                <span className={`pipeline__dot${enabledHere.length > 0 ? ' is-active' : ''}`} aria-hidden>
                  {enabledHere.length > 0 ? <Check size={11} strokeWidth={2.2} /> : null}
                </span>
                <span className="pipeline__name">{placements[placement]}</span>
                {enabledHere.length > 0 ? (
                  <span className="pipeline__chips">
                    {enabledHere.map((c) => (
                      <span key={c.id} className="tag tag--accent">
                        {c.name}
                      </span>
                    ))}
                  </span>
                ) : null}
              </div>
            </div>
          )
        })}
      </div>

      <div className="controls">
        {controls.map((c) => {
          const isOn = enabled.includes(c.id)
          const tooExpensive = !isOn && c.cost > remaining
          return (
            <div key={c.id} className={`control${isOn ? ' is-on' : ''}`}>
              <label className="control__row">
                <input
                  type="checkbox"
                  className="control__checkbox"
                  checked={isOn}
                  disabled={tooExpensive}
                  onChange={() => onToggle(c.id)}
                />
                <span className="control__box" aria-hidden>
                  {isOn ? <Check size={14} strokeWidth={2.2} /> : null}
                </span>
                <span className="control__text">
                  <span className="control__name">{c.name}</span>
                  <span className="control__what muted">{c.what}</span>
                  {isOn ? (
                    <span className="control__trade">
                      <span className="text-label faint" style={{ color: 'var(--color-accent-bright)' }}>
                        {t('labData.terms.stage')}
                      </span>{' '}
                      <span className="muted">{c.stops}</span>
                      <span className="text-label faint">{t('labData.terms.tradeoff')}</span>{' '}
                      <span className="muted">{c.limitation}</span>
                    </span>
                  ) : null}
                </span>
                <span className="control__cost text-mono accent-text">{c.cost}</span>
              </label>
              {tooExpensive ? (
                <span className="control__hint">
                  <Lock size={12} strokeWidth={2} aria-hidden />
                  {t('steps.defend.tooExpensive', { cost: c.cost, remaining })}
                </span>
              ) : null}
            </div>
          )
        })}
      </div>
    </div>
  )
}
import { Check, RotateCcw, Lock } from 'lucide-react'
import { CONTROLS, PLACEMENT_LABEL, SECURITY_BUDGET } from '../data'
import { computeCost } from '../state'
import type { ControlId } from '../types'

const PIPELINE = ['internet', 'email', 'employee', 'network', 'server', 'database'] as const

interface DefenseBuilderProps {
  enabled: ControlId[]
  onToggle: (id: ControlId) => void
  onReset: () => void
}

export function DefenseBuilder({ enabled, onToggle, onReset }: DefenseBuilderProps) {
  const costMap = Object.fromEntries(CONTROLS.map((c) => [c.id, c.cost])) as Record<ControlId, number>
  const spent = computeCost(enabled, costMap)
  const remaining = SECURITY_BUDGET - spent

  return (
    <div className="stack-5">
      <div className="defhead">
        <div className="defhead__identity">
          <span className="text-label muted">Security budget</span>
          <span className="text-mono accent-text defhead__budget">{SECURITY_BUDGET} points</span>
          <span className="muted">Simulation cost, not real-world prices.</span>
        </div>
        <div className="defhead__meter" aria-label={`Remaining budget ${remaining} points`}>
          <span className="text-label muted">Remaining</span>
          <span className={`text-mono defhead__remaining${remaining < 25 ? ' is-low' : ''}`}>
            {remaining}
          </span>
        </div>
        <button type="button" className="iconbtn" onClick={onReset} aria-label="Clear all selected controls" disabled={enabled.length === 0}>
          <RotateCcw size={16} strokeWidth={1.5} />
        </button>
      </div>

      <div className="pipeline" aria-label="Where your defenses sit">
        {PIPELINE.map((placement, i) => {
          const controlsHere = CONTROLS.filter((c) => c.placement === placement)
          const enabledHere = controlsHere.filter((c) => enabled.includes(c.id))
          return (
            <div key={placement} className="pipeline__layer">
              {i > 0 ? <span className="pipeline__line" aria-hidden /> : null}
              <div className="pipeline__row">
                <span className={`pipeline__dot${enabledHere.length > 0 ? ' is-active' : ''}`} aria-hidden>
                  {enabledHere.length > 0 ? <Check size={11} strokeWidth={2.2} /> : null}
                </span>
                <span className="pipeline__name">{PLACEMENT_LABEL[placement]}</span>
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
        {CONTROLS.map((c) => {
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
                        Stops
                      </span>{' '}
                      <span className="muted">{c.stops}</span>
                      <span className="text-label faint">Trade-off</span>{' '}
                      <span className="muted">{c.limitation}</span>
                    </span>
                  ) : null}
                </span>
                <span className="control__cost text-mono accent-text">{c.cost}</span>
              </label>
              {tooExpensive ? (
                <span className="control__hint">
                  <Lock size={12} strokeWidth={2} aria-hidden />
                  Costs {c.cost}, which exceeds your remaining budget of {remaining}.
                </span>
              ) : null}
            </div>
          )
        })}
      </div>
    </div>
  )
}
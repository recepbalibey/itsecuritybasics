import { ArrowRight } from 'lucide-react'
import { noDefenseRun, scoreRun } from '../engine'
import { OBJECTIVES } from '../data'
import { StepFrame } from '../components/StepFrame'
import { Button } from '../../../design-system/Button'
import { Tag, Status } from '../../../design-system/Status'
import type { AttackRun, ObjectiveId } from '../types'

interface CompareStepProps {
  afterRun: AttackRun
  objective: ObjectiveId
  onContinue: () => void
}

export function CompareStep({ afterRun, objective, onContinue }: CompareStepProps) {
  const before = noDefenseRun(objective)
  const scored = scoreRun(afterRun)
  const objectiveLabel = OBJECTIVES.find((o) => o.id === objective)?.label ?? ''

  return (
    <StepFrame
      kicker="Step 08 · Compare results"
      phase="defender"
      title="What changed because of your decisions?"
      guidance={`The same attack, before and after your controls. The numbers come from your choices inside this simulation.`}
      footer={
        <div className="row step-footer">
          <Button onClick={onContinue}>
            Continue
            <ArrowRight size={16} strokeWidth={1.75} aria-hidden />
          </Button>
        </div>
      }
    >
      <div className="stack-5">
        <div className="compare">
          <section className="compare__board">
            <div className="compare__head">
              <span className="text-label muted">Before</span>
              <span className="tag">No defenses</span>
            </div>
            <CompareRow label="Attack progression" value={`${before.passedCount} stages`} />
            <CompareRow label="Objective" value={objectiveLabel} />
            <CompareRow label="Confidentiality" value={status(before.confidentiality)} tone={tone(before.confidentiality)} />
            <CompareRow label="Integrity" value={status(before.integrity)} tone={tone(before.integrity)} />
            <CompareRow label="Availability" value={status(before.availability)} tone={tone(before.availability)} />
            <CompareResult label="Business impact" value="HIGH" />
          </section>

          <section className="compare__board compare__board--after">
            <div className="compare__head">
              <span className="text-label muted">After</span>
              <span className="tag tag--accent">Your defenses</span>
            </div>
            <CompareRow label="Attack progression" value={`${scoreOfRun(afterRun)} stages`} />
            <CompareRow label="Objective" value={objectiveLabel} />
            <CompareRow label="Confidentiality" value={status(afterRun.confidentiality)} tone={tone(afterRun.confidentiality)} />
            <CompareRow label="Integrity" value={status(afterRun.integrity)} tone={tone(afterRun.integrity)} />
            <CompareRow label="Availability" value={status(afterRun.availability)} tone={tone(afterRun.availability)} />
            <CompareResult label="Business impact" value={impact(afterRun)} />
          </section>
        </div>

        <div className="result-row">
          <section className="score panel panel--inset">
            <span className="text-label muted">Simulation score</span>
            <span className="score__num text-mono">{scored.score}</span>
            <span className="text-mono faint">/ 100</span>
            <div className="progress-bar" style={{ width: '100%' }} aria-hidden>
              <div className="progress-bar__fill" style={{ width: `${scored.score}%` }} />
            </div>
            <span className="muted" style={{ fontSize: 13 }}>
              Derived from your decisions, not a real-world measurement.
            </span>
          </section>

          <section className="why panel panel--elevated">
            <span className="text-label muted">Why did your defense work, or not?</span>
            <ul className="why__list">
              {scored.why.length === 0 ? (
                <li className="muted">No controls were selected. The attack ran unopposed.</li>
              ) : (
                scored.why.map((w, i) => (
                  <li key={i} className="why__item">
                    <Status tone="accent" icon={w.stage === 'recovery' ? 'check' : 'info'}>
                      <span className="why__stage text-mono">{w.stage}</span>
                      {w.detail}
                    </Status>
                  </li>
                ))
              )}
            </ul>
          </section>
        </div>
      </div>
    </StepFrame>
  )
}

function scoreOfRun(run: AttackRun) {
  return run.passedCount
}

function CompareRow({
  label,
  value,
  tone,
}: {
  label: string
  value: string
  tone?: 'bad' | 'good' | 'neutral'
}) {
  const t = tone === 'bad' ? 'compromised' : tone === 'good' ? 'protected' : 'neutral'
  return (
    <div className="compare__row">
      <span className="muted">{label}</span>
      <Tag tone={t}>{value}</Tag>
    </div>
  )
}

function CompareResult({ label, value }: { label: string; value: string }) {
  const bad = value === 'HIGH'
  return (
    <div className="compare__row compare__row--total">
      <span className="muted">{label}</span>
      <span className={bad ? 'accent-text text-mono' : 'text-mono'}>{value}</span>
    </div>
  )
}

function status(s: string) {
  return s
}

function tone(s: string): 'bad' | 'good' | 'neutral' {
  if (s === 'COMPROMISED' || s === 'AT RISK') return 'bad'
  if (s === 'PROTECTED' || s === 'RECOVERED') return 'good'
  return 'neutral'
}

function impact(run: AttackRun) {
  const anyHurt =
    run.confidentiality === 'COMPROMISED' ||
    run.integrity === 'COMPROMISED' ||
    run.availability === 'COMPROMISED' ||
    run.availability === 'AT RISK'
  return anyHurt ? 'HIGH' : 'LOWER'
}
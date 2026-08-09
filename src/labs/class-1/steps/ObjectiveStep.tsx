import { ArrowRight } from 'lucide-react'
import { OBJECTIVES } from '../data'
import { objectiveStatuses } from '../engine'
import { StepFrame, Callout } from '../components/StepFrame'
import { Button } from '../../../design-system/Button'
import { Tag } from '../../../design-system/Status'
import type { CIAStatus, ObjectiveId } from '../types'

interface ObjectiveStepProps {
  objective: ObjectiveId
  onObjective: (id: ObjectiveId) => void
  onContinue: () => void
}

const CIA_LABEL: Record<string, string> = {
  confidentiality: 'Confidentiality',
  integrity: 'Integrity',
  availability: 'Availability',
}

const CIA_HINT: Record<string, string> = {
  confidentiality: 'Who can see the data?',
  integrity: 'Who can change the data?',
  availability: 'Can legitimate users access it?',
}

function ImpactRow({ name, status }: { name: string; status: CIAStatus }) {
  const blocked = status === 'COMPROMISED' || status === 'AT RISK'
  return (
    <div className="impact-row">
      <span className="impact-row__name muted">{name}</span>
      <Tag tone={blocked ? 'compromised' : 'protected'}>{status}</Tag>
    </div>
  )
}

export function ObjectiveStep({ objective, onObjective, onContinue }: ObjectiveStepProps) {
  const impact = objectiveStatuses(objective)

  return (
    <StepFrame
      kicker="Step 05 · Actions on objectives"
      phase="attacker"
      title="What damage can you do from inside?"
      guidance="The attack succeeded. Choose the attacker's goal and watch which security property it damages."
      footer={
        <div className="step-footer">
          <Button onClick={onContinue}>
            Continue
            <ArrowRight size={16} strokeWidth={1.75} aria-hidden />
          </Button>
        </div>
      }
    >
      <div className="objectives">
        <div className="objectives__grid">
          {OBJECTIVES.map((o) => {
            const isOn = o.id === objective
            return (
              <button
                key={o.id}
                type="button"
                className={`objective${isOn ? ' is-on' : ''}`}
                onClick={() => onObjective(o.id)}
                aria-pressed={isOn}
              >
                <span className="objective__head">
                  <span className="objective__title">{o.label}</span>
                  <span className="text-label muted">{CIA_LABEL[o.primaryCia]}</span>
                </span>
                <span className="muted">{o.detail}</span>
              </button>
            )
          })}
        </div>

        <div className="objectives__result">
          <div className="panel panel--inset impact">
            <span className="text-label muted">Consequence</span>
            <p className="text-section">Objective executed.</p>
            {(['confidentiality', 'integrity', 'availability'] as const).map((key) => (
              <ImpactRow key={key} name={CIA_HINT[key]} status={impact[key]} />
            ))}
            <p className="muted">
              {CIA_LABEL[OBJECTIVES.find((o) => o.id === objective)!.primaryCia]} took the hit.
              The other properties stayed unchanged.
            </p>
          </div>

          <Callout label="CIA through consequences">
            <p>
              Each objective attacks a different <strong>security property</strong>. Stealing data
              harms confidentiality. Changing records harms integrity. Locking systems harms
              availability.
            </p>
            <p className="muted">
              Security controls keep those properties intact. You will choose them next.
            </p>
          </Callout>
        </div>
      </div>
    </StepFrame>
  )
}
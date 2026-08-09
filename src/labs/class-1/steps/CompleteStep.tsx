import { ArrowRight, CircleCheck } from 'lucide-react'
import { StepFrame } from '../components/StepFrame'
import { Button } from '../../../design-system/Button'

const LEARNED = [
  'Identify assets',
  'Recognize threats',
  'Understand vulnerabilities',
  'Trace an attack',
  'Apply security controls',
  'Think in CIA',
  'Understand defense in depth',
  'Connect controls to the NIST framework',
]

interface CompleteStepProps {
  score: number
  onContinue: () => void
}

export function CompleteStep({ score, onContinue }: CompleteStepProps) {
  return (
    <StepFrame kicker="Class 01" title="Class complete." guidance="You went from an open door to a defended company in nine steps.">
      <div className="complete">
        <div className="complete__badge" aria-hidden>
          <CircleCheck size={26} strokeWidth={1.5} />
        </div>

        <div className="complete__panel panel panel--inset">
          <span className="text-label muted">You learned to</span>
          <ul className="complete__learned">
            {LEARNED.map((item) => (
              <li key={item}>
                <CircleCheck size={14} strokeWidth={1.75} aria-hidden className="accent-text" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="complete__score panel panel--inset">
          <span className="text-label muted">Simulation score</span>
          <span className="text-mono accent-text" style={{ fontSize: 30, fontWeight: 600 }}>
            {score}
          </span>
          <span className="text-mono faint">/ 100</span>
        </div>

        <div className="complete__next">
          <span className="text-label muted">Next</span>
          <p className="text-section">Class 2 · Cryptography</p>
          <p className="muted">NovaTech needs to protect sensitive data. Coming later in this course.</p>
        </div>

        <Button onClick={onContinue} style={{ minWidth: 200 }}>
          Continue
          <ArrowRight size={16} strokeWidth={1.75} aria-hidden />
        </Button>
      </div>
    </StepFrame>
  )
}
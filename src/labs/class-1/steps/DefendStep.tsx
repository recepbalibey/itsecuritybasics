import { Shield, Play } from 'lucide-react'
import { DefenseBuilder } from '../components/DefenseBuilder'
import { StepFrame, Callout } from '../components/StepFrame'
import { Button } from '../../../design-system/Button'
import { Status } from '../../../design-system/Status'
import type { ControlId } from '../types'

interface DefendStepProps {
  enabled: ControlId[]
  onToggle: (id: ControlId) => void
  onReset: () => void
  onRun: () => void
}

export function DefendStep({ enabled, onToggle, onReset, onRun }: DefendStepProps) {
  return (
    <StepFrame
      kicker="Step 06 · Defend NovaTech"
      phase="defender"
      title="Where could you have stopped the attack?"
      guidance="You just ran the whole attack. Security is risk management. You have a limited budget and must prioritise. Choose controls and place them."
      footer={
        <div className="row step-footer">
          <Button onClick={onRun}>
            <Play size={15} strokeWidth={1.75} aria-hidden />
            Run Attack
          </Button>
          <Button variant="ghost" onClick={onReset} disabled={enabled.length === 0}>
            Reset selection
          </Button>
        </div>
      }
    >
      <div className="stack-4">
        <div className="defense-intro panel panel--inset">
          <Shield size={18} strokeWidth={1.5} aria-hidden className="accent-text" />
          <div className="stack-2">
            <p>
              Costs are <strong>simulation costs</strong>, not real-world prices. They exist so
              you cannot simply buy everything.
            </p>
            <p className="muted">
              You can run the attack with any combination, including none. Then you will see what
              your priorities actually stopped.
            </p>
          </div>
        </div>
        <Callout label="Defense in depth" tone="neutral">
          <div className="stack-2">
            <p className="muted">
              One control rarely stops an entire attack. Layers of controls, placed at different
              points, cut the attack short where earlier ones fail.
            </p>
            <div className="row" style={{ flexWrap: 'wrap' }}>
              <Status tone="accent">Email gateway</Status>
              <span className="faint">→</span>
              <Status tone="accent">Employee</Status>
              <span className="faint">→</span>
              <Status tone="accent">Internal network</Status>
              <span className="faint">→</span>
              <Status tone="accent">Database</Status>
            </div>
          </div>
        </Callout>
        <DefenseBuilder enabled={enabled} onToggle={onToggle} onReset={onReset} />
      </div>
    </StepFrame>
  )
}
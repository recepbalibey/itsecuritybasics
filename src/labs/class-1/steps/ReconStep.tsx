import { useState } from 'react'
import { ArrowRight, Globe, Users, Server, FileSearch } from 'lucide-react'
import { EMPLOYEES } from '../data'
import { StepFrame, Callout } from '../components/StepFrame'
import { Button } from '../../../design-system/Button'

const RECON = [
  { id: 'website', label: 'Inspect the website', icon: Globe, reveal: 'The company site runs an older web framework. It lists products and a support contact. Nothing is exploited. It is simply public information.' },
  { id: 'employees', label: 'Inspect employees', icon: Users, reveal: 'Employees are easy to identify: Alice Novak (Finance), Bob Keller (Development), Carol Weiss (IT Operations). Emails follow firstname@novatech.example.' },
  { id: 'services', label: 'Inspect public services', icon: Server, reveal: 'The web and mail services answer normally. No extra protection is visible at the edge.' },
  { id: 'company', label: 'Inspect company info', icon: FileSearch, reveal: 'NovaTech is small, processes customer payments, and depends on a handful of employees. The attack surface is intentionally human-sized.' },
] as const

interface ReconStepProps {
  onContinue: () => void
}

export function ReconStep({ onContinue }: ReconStepProps) {
  const [picked, setPicked] = useState<string[]>([])
  const [revealed, setRevealed] = useState<string | null>(null)

  const pick = (id: string) => {
    setPicked((prev) => (prev.includes(id) ? prev : [...prev, id]))
    setRevealed(id)
  }

  return (
    <StepFrame
      kicker="Step 02 · Reconnaissance"
      phase="attacker"
      title="What can you learn without breaking in?"
      guidance="Before any attack, an attacker gathers information. Investigate public sources. Nothing is exploited yet."
      footer={
        <div className="step-footer">
          <Button onClick={onContinue} disabled={picked.length < 2}>
            Continue
            <ArrowRight size={16} strokeWidth={1.75} aria-hidden />
          </Button>
          <span className="muted" style={{ fontSize: 13 }}>
            Investigate at least two sources of information.
          </span>
        </div>
      }
    >
      <div className="recon">
        <div className="recon__intel panel panel--inset">
          <span className="text-label muted">What is publicly known about NovaTech</span>
          <div className="recon__facts">
            <div className="recon__fact">
              <span className="text-label faint">Website</span>
              <span className="text-mono">www.novatech.example</span>
            </div>
            <div className="recon__fact">
              <span className="text-label faint">Employees</span>
              <span className="text-mono">{EMPLOYEES.map((e) => e.name.split(' ')[0]).join(' · ')}</span>
            </div>
            <div className="recon__fact">
              <span className="text-label faint">Support</span>
              <span className="text-mono">support@novatech.example</span>
            </div>
            <div className="recon__fact">
              <span className="text-label faint">Technology</span>
              <span className="text-mono">Web application · email gateway</span>
            </div>
          </div>
        </div>

        <div className="recon__actions">
          <span className="text-label muted">Choose what to investigate</span>
          <div className="recon__grid">
            {RECON.map((r) => {
              const Icon = r.icon
              const isOn = picked.includes(r.id)
              return (
                <button
                  key={r.id}
                  type="button"
                  className={`recon__action${isOn ? ' is-on' : ''}`}
                  onClick={() => pick(r.id)}
                  aria-pressed={isOn}
                >
                  <Icon size={18} strokeWidth={1.5} aria-hidden />
                  <span className="recon__action-label">{r.label}</span>
                  {isOn ? <span className="tag tag--accent">Investigated</span> : <span className="tag">Not yet</span>}
                </button>
              )
            })}
          </div>
        </div>

        {revealed ? (
          <Callout label="Information gathered">
            <p>{RECON.find((r) => r.id === revealed)?.reveal}</p>
            <p className="muted">
              You did not exploit anything. You collected information. This stage is called{' '}
              <strong>reconnaissance</strong>, and it is where most attacks begin.
            </p>
          </Callout>
        ) : null}
      </div>
    </StepFrame>
  )
}
import { useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { ASSETS } from '../data'
import { StepFrame, Callout } from '../components/StepFrame'
import { SystemMap, AssetInspector } from '../components/SystemMap'
import { Button } from '../../../design-system/Button'

interface UnderstandStepProps {
  onContinue: () => void
}

export function UnderstandStep({ onContinue }: UnderstandStepProps) {
  const [selected, setSelected] = useState<string | null>(null)
  const [inspected, setInspected] = useState<string[]>([])
  const visible = selected ? ASSETS.find((a) => a.id === selected) ?? null : null

  const select = (id: string) => {
    setSelected(id)
    setInspected((prev) => (prev.includes(id) ? prev : [...prev, id]))
  }

  return (
    <StepFrame
      kicker="Step 01 · Understand NovaTech"
      phase="attacker"
      title="This is the system you need to protect."
      guidance="NovaTech is a small technology company. Inspect the assets to understand what security means here. Every screen answers one question."
      footer={
        <div className="row">
          <Button onClick={onContinue} disabled={inspected.length < 3}>
            Continue
            <ArrowRight size={16} strokeWidth={1.75} aria-hidden />
          </Button>
          <span className="muted" style={{ fontSize: 13 }}>
            Inspect at least three assets to continue.
          </span>
        </div>
      }
    >
      <div className="understand">
        <div className="understand__map">
          <div className="understand__status panel panel--inset">
            <span className="text-label muted">NovaTech · current security</span>
            <span className="text-mono accent-text" style={{ fontSize: 26, fontWeight: 600 }}>
              Weak
            </span>
            <span className="muted">No perimeter, no monitoring, shared admin accounts.</span>
          </div>
          <SystemMap assets={ASSETS} selected={selected} onSelect={select} />
          <p className="muted" style={{ fontSize: 13 }}>
            The map is conceptual. Assets connect through the internal network you see between
            the zones.
          </p>
        </div>
        <div className="understand__side">
          {visible ? (
            <AssetInspector asset={visible} onClose={() => setSelected(null)} />
          ) : (
            <div className="state-block state-block--tall">
              <span className="text-label accent-text">Inspect an asset</span>
              <p className="muted">
                Click an asset on the map to see why it matters and how losing it would hurt NovaTech.
              </p>
            </div>
          )}
          {inspected.length >= 3 ? (
            <Callout label="Understand · CIA triad">
              <p className="muted">
                Security is often described by three properties. You will see them on every asset:
              </p>
              <ul className="cia-list">
                <li>
                  <strong>Confidentiality</strong>: who can see the data?
                </li>
                <li>
                  <strong>Integrity</strong>: who can change the data?
                </li>
                <li>
                  <strong>Availability</strong>: can legitimate users access it?
                </li>
              </ul>
            </Callout>
          ) : null}
        </div>
      </div>
    </StepFrame>
  )
}
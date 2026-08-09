import { Button } from '../design-system/Button'
import { Panel, PanelHeader } from '../design-system/Panel'
import { Status, Tag } from '../design-system/Status'
import { ProgressIndicator } from '../design-system/ProgressIndicator'
import { Skeleton, SkeletonText } from '../design-system/Skeleton'
import { EmptyState, ErrorState, SuccessState } from '../design-system/State'
import { EventLog } from '../design-system/EventLog'

export function DesignSystem() {
  return (
    <div className="page screen-enter">
      <div className="container stack-6" style={{ maxWidth: 760 }}>
        <header className="page-head">
          <p className="text-label muted">Internal route · developers only</p>
          <h1 className="text-section">Design system</h1>
          <p className="muted">Reference implementation of shared primitives. Defined in style-guide.md.</p>
        </header>

        <section className="stack-3">
          <h2 className="text-label muted">Typography</h2>
          <p className="text-hero">Hero: learn security by interacting.</p>
          <p className="text-section">Section title: how far did the attack get?</p>
          <p className="text-body">Body: NovaTech is a small technology company with a weak security posture.</p>
          <p className="text-label accent-text">Label: class 01</p>
          <p className="text-mono">Mono: 10:04:12  ALERT  Credential attack detected</p>
        </section>

        <section className="stack-3">
          <h2 className="text-label muted">Buttons</h2>
          <div className="row" style={{ flexWrap: 'wrap' }}>
            <Button>Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="ghost">Ghost</Button>
            <Button loading>Loading</Button>
            <Button disabled>Disabled</Button>
          </div>
        </section>

        <section className="stack-3">
          <h2 className="text-label muted">Panels</h2>
          <div className="grid-2">
            <Panel emphasis="elevated">
              <PanelHeader>
                <span className="text-label muted">Elevated</span>
                <Tag>High</Tag>
              </PanelHeader>
              <div className="panel-body stack-2">
                <p className="muted">Standard content surface. Hairline border.</p>
              </div>
            </Panel>
            <Panel emphasis="glass">
              <PanelHeader>
                <span className="text-label muted">Glass</span>
              </PanelHeader>
              <div className="panel-body stack-2">
                <p className="muted">Overlaid translucent panel with backdrop blur.</p>
              </div>
            </Panel>
          </div>
        </section>

        <section className="stack-3">
          <h2 className="text-label muted">Status &amp; tags</h2>
          <div className="row" style={{ flexWrap: 'wrap' }}>
            <Status tone="accent" icon="info">
              Current stage
            </Status>
            <Status tone="accent" icon="check">
              Complete
            </Status>
            <Status tone="blocked" icon="off">
              Blocked
            </Status>
            <Status tone="muted">Muted</Status>
            <Tag tone="high">High</Tag>
            <Tag tone="medium">Medium</Tag>
            <Tag tone="low">Low</Tag>
            <Tag tone="protected">Protected</Tag>
            <Tag tone="compromised">Compromised</Tag>
          </div>
        </section>

        <section className="stack-3">
          <h2 className="text-label muted">Progress</h2>
          <ProgressIndicator step={3} total={9} label="Test" />
        </section>

        <section className="stack-3">
          <h2 className="text-label muted">Loading</h2>
          <div className="stack-3">
            <Skeleton height={14} width="60%" />
            <SkeletonText lines={3} />
          </div>
        </section>

        <section className="stack-3">
          <h2 className="text-label muted">Empty</h2>
          <EmptyState title="No events yet." body="Run the simulation to generate events." />
        </section>

        <section className="stack-3">
          <h2 className="text-label muted">Success</h2>
          <SuccessState compact title="Attack stopped at initial access." body="MFA blocked the stolen credentials." />
        </section>

        <section className="stack-3">
          <h2 className="text-label muted">Error</h2>
          <ErrorState title="The simulation lost its state." body="Your progress in this step could not be restored." onRetry={() => undefined} />
        </section>

        <section className="stack-3">
          <h2 className="text-label muted">Event log</h2>
          <Panel emphasis="inset">
            <div className="panel-body">
              <EventLog
                entries={[
                  { time: '10:04:12', level: 'info', message: 'DNS request observed' },
                  { time: '10:04:18', level: 'warn', message: 'Suspicious login on alice@novatech.example' },
                  { time: '10:04:22', level: 'alert', message: 'Credential attack detected' },
                ]}
              />
            </div>
          </Panel>
        </section>
      </div>
    </div>
  )
}
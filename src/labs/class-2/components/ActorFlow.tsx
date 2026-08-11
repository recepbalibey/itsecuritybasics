export interface ActorFlowNode {
  id: string
  label: string
  sub?: string
}

type ConnectorTone = 'base' | 'accent' | 'none'

interface ActorFlowProps {
  nodes: ActorFlowNode[]
  connectors: ConnectorTone[]
  highlight: string[]
  status?: string
}

/* Actor diagram (Alice / Eve / Bob). Horizontal on desktop, vertical on
   mobile. Accent connectors mark the active attack path. */
export function ActorFlow({ nodes, connectors, highlight, status }: ActorFlowProps) {
  return (
    <div className="c2-flow c2-flow--actors" role="img" aria-label={status ?? nodes.map((n) => n.label).join(' → ')}>
      {nodes.map((n, i) => {
        const active = highlight.includes(n.id)
        return (
          <span key={n.id} className="c2-flow__unit">
            {i > 0 ? (
              <span
                className={`c2-flow__connector c2-flow__connector--${connectors[i - 1] ?? 'base'}`}
                aria-hidden
              >
                <span className="c2-flow__line" />
                <span className="c2-flow__head" />
              </span>
            ) : null}
            <span className={`c2-flow__node${active ? ' is-accent' : ''}`}>
              <span className="c2-flow__label">{n.label}</span>
              {n.sub ? <span className="c2-flow__sub muted">{n.sub}</span> : null}
            </span>
          </span>
        )
      })}
    </div>
  )
}
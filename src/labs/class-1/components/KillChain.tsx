import { Check, X, ArrowDown } from 'lucide-react'
import { useLabCopy } from '../copy'
import type { KillStageId } from '../types'

export type StageState = 'done' | 'current' | 'blocked' | 'future'

const stateOf = (s: StageState) => {
  const map: Record<StageState, string> = {
    done: 'killchain__stage--done',
    current: 'killchain__stage--current',
    blocked: 'killchain__stage--blocked',
    future: 'killchain__stage--future',
  }
  return map[s]
}

interface KillChainProps {
  states: Partial<Record<KillStageId, StageState>>
  compact?: boolean
}

export function KillChain({ states, compact }: KillChainProps) {
  const { stages } = useLabCopy()
  return (
    <ol className={`killchain${compact ? ' killchain--compact' : ''}`}>
      {stages.map((s, i) => {
        const st = states[s.id] ?? 'future'
        return (
          <li key={s.id} className={`killchain__stage ${stateOf(st)}`}>
            <span className="killchain__node" aria-hidden>
              {st === 'current' ? null : st === 'done' ? (
                <Check size={12} strokeWidth={2} />
              ) : st === 'blocked' ? (
                <X size={12} strokeWidth={2} />
              ) : (
                <span className="killchain__num">{i + 1}</span>
              )}
            </span>
            <span className="killchain__label">
              <span className="killchain__name">{s.label}</span>
              {!compact ? <span className="killchain__blurb muted">{s.blurb}</span> : null}
            </span>
            {st === 'current' ? <ArrowDown className="killchain__arrow" size={14} strokeWidth={1.5} aria-hidden /> : null}
          </li>
        )
      })}
    </ol>
  )
}
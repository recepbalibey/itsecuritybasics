import type { ReactNode } from 'react'
import { SearchX, AlertOctagon, RotateCcw, CircleCheck } from 'lucide-react'
import { Button } from './Button'

function Icon({ children }: { children: ReactNode }) {
  return <span className="state-block__icon">{children}</span>
}

interface EmptyStateProps {
  title: string
  body?: string
  action?: ReactNode
}

export function EmptyState({ title, body, action }: EmptyStateProps) {
  return (
    <div className="state-block" role="status">
      <Icon>
        <SearchX size={18} strokeWidth={1.5} aria-hidden />
      </Icon>
      <p className="text-section">{title}</p>
      {body ? <p className="muted">{body}</p> : null}
      {action ? <div className="step-enter">{action}</div> : null}
    </div>
  )
}

interface ErrorStateProps {
  title: string
  body?: string
  onRetry?: () => void
}

export function ErrorState({ title, body, onRetry }: ErrorStateProps) {
  return (
    <div className="state-block" role="alert">
      <Icon>
        <AlertOctagon size={18} strokeWidth={1.5} aria-hidden />
      </Icon>
      <p className="text-section">{title}</p>
      {body ? <p className="muted">{body}</p> : null}
      {onRetry ? (
        <Button variant="secondary" size="sm" onClick={onRetry}>
          <RotateCcw size={15} strokeWidth={1.75} aria-hidden />
          Try again
        </Button>
      ) : null}
    </div>
  )
}

interface SuccessStateProps {
  title: string
  body?: string
  action?: ReactNode
  compact?: boolean
}

export function SuccessState({ title, body, action, compact }: SuccessStateProps) {
  return (
    <div className={`completion${compact ? ' completion--compact' : ''}`}>
      <span className="completion__badge" aria-hidden>
        <CircleCheck size={20} strokeWidth={1.5} />
      </span>
      <p className="text-section">{title}</p>
      {body ? <p className="muted">{body}</p> : null}
      {action}
    </div>
  )
}
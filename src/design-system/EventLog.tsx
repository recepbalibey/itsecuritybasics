export type LogLevel = 'info' | 'warn' | 'alert' | 'ok'

export interface LogEntry {
  time: string
  level: LogLevel
  message: string
}

const levelLabel = (level: LogLevel) => {
  switch (level) {
    case 'info':
      return 'INFO'
    case 'warn':
      return 'WARN'
    case 'alert':
      return 'ALERT'
    case 'ok':
      return 'OK'
  }
}

interface EventLogProps {
  entries: LogEntry[]
  emptyLabel?: string
  maxHeight?: number
  className?: string
}

export function EventLog({ entries, emptyLabel = 'No events yet.', maxHeight, className }: EventLogProps) {
  if (entries.length === 0) {
    return (
      <div className={`event-log event-log--empty ${className ?? ''}`} role="status">
        <span className="muted">{emptyLabel}</span>
      </div>
    )
  }
  return (
    <ol className={`event-log ${className ?? ''}`} style={{ maxHeight }} role="log" aria-live="polite">
      {entries.map((e, i) => (
        <li key={i} className={`event-log__line event-log__line--${e.level}`}>
          <span className="event-log__level">{levelLabel(e.level)}</span>
          <span className="event-log__time">{e.time}</span>
          <span className="event-log__msg">{e.message}</span>
        </li>
      ))}
    </ol>
  )
}
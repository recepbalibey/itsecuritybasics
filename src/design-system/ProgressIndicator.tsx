interface ProgressProps {
  step: number
  total: number
  label: string
}

export function ProgressIndicator({ step, total, label }: ProgressProps) {
  const bars = Array.from({ length: total }, (_, i) => i < step)
  return (
    <div className="progress" aria-label={`${label}, step ${step} of ${total}`}>
      <ol className="progress__bars">
        {bars.map((done, i) => (
          <li
            key={i}
            className={[done ? 'progress__bar is-on' : 'progress__bar', i === step - 1 ? 'is-current' : '']
              .filter(Boolean)
              .join(' ')}
            aria-hidden
          />
        ))}
      </ol>
      <span className="progress__count text-mono">
        {String(step).padStart(2, '0')} / {String(total).padStart(2, '0')}
      </span>
    </div>
  )
}
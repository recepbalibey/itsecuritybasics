import { Check, X } from 'lucide-react'

interface CheckpointProps {
  id: string
  label: string
  question: string
  options: string[]
  answer: number
  value: number | undefined
  onAnswer: (value: number) => void
  explain: string
  correctLabel: string
  wrongLabel: string
}

/* One-question micro-check with immediate feedback. Used sparingly so the
   experiments stay the main event. */
export function Checkpoint({
  id,
  label,
  question,
  options,
  answer,
  value,
  onAnswer,
  explain,
  correctLabel,
  wrongLabel,
}: CheckpointProps) {
  const answered = value !== undefined
  return (
    <div className="c2-check">
      <span className="text-label muted">{label}</span>
      <p className="c2-check__question">{question}</p>
      <div className="c2-check__options" role="radiogroup" aria-label={question}>
        {options.map((opt, i) => {
          const selected = value === i
          const isAnswer = i === answer
          return (
            <button
              key={i}
              type="button"
              role="radio"
              aria-checked={selected}
              className={[
                'c2-check__opt',
                selected ? ' is-on' : '',
                answered && selected && !isAnswer ? ' is-wrong' : '',
                answered && isAnswer ? ' is-right' : '',
              ].join(' ')}
              onClick={() => onAnswer(i)}
            >
              <span className="c2-check__key">{String.fromCharCode(65 + i)}</span>
              <span>{opt}</span>
              {answered && isAnswer ? <Check size={14} strokeWidth={2} aria-hidden className="c2-check__icon" /> : null}
              {selected && !isAnswer ? <X size={14} strokeWidth={2} aria-hidden className="c2-check__icon" /> : null}
            </button>
          )
        })}
      </div>
      {answered ? (
        <p className={value === answer ? 'c2-check__feedback is-good' : 'c2-check__feedback is-bad'}>
          {value === answer ? `${correctLabel} ` : `${wrongLabel} `}
          {explain}
        </p>
      ) : null}
      <span className="sr-only" id={`cp-${id}`}>
        {question}
      </span>
    </div>
  )
}
import { ArrowRight, Check, X } from 'lucide-react'
import type { ReactNode } from 'react'
import { QUIZ } from '../data'
import { StepFrame } from '../components/StepFrame'
import { Button } from '../../../design-system/Button'
import type { ControlId } from '../types'

interface AssessStepProps {
  enabled: ControlId[]
  hasRecovery: boolean
  hasMonitoring: boolean
  objectivesReached: boolean
  quiz: Record<number, number>
  onAnswer: (q: number, a: number) => void
  onContinue: () => void
}

function NistItem({ name, title, done, children }: { name: string; title: string; done: boolean; children: ReactNode }) {
  return (
    <div className={`nist${done ? ' is-done' : ''}`}>
      <span className="nist__head">
        <span className="nist__name text-mono">{name}</span>
        <span className="nist__dot" aria-hidden>
          {done ? <Check size={12} strokeWidth={2.2} /> : null}
        </span>
      </span>
      <span className="nist__title">{title}</span>
      <span className="muted">{children}</span>
    </div>
  )
}

export function AssessStep({
  enabled,
  hasRecovery,
  hasMonitoring,
  objectivesReached,
  quiz,
  onAnswer,
  onContinue,
}: AssessStepProps) {
  const controlNames = enabled.length ? enabled.map((id) => CONTROL_NAME[id] ?? id).join(', ') : 'none'
  const allAnswered = QUIZ.every((q) => quiz[q.id] !== undefined)
  const correct = QUIZ.filter((q) => quiz[q.id] === q.answer).length

  return (
    <StepFrame
      kicker="Step 09 · Final assessment"
      phase="defender"
      title="You were already following a framework."
      guidance="Your simulation actions map directly onto the NIST Cybersecurity Framework. Then confirm the core ideas."
      footer={
        <div className="row step-footer">
          <Button onClick={onContinue} disabled={!allAnswered}>
            Submit
            <ArrowRight size={16} strokeWidth={1.75} aria-hidden />
          </Button>
          {!allAnswered ? (
            <span className="muted" style={{ fontSize: 13 }}>
              Answer every scenario to continue.
            </span>
          ) : (
            <span className="accent-text text-mono">{correct} / {QUIZ.length} correct</span>
          )}
        </div>
      }
    >
      <div className="stack-5">
        <section className="stack-3">
          <span className="text-label muted">NIST Cybersecurity Framework</span>
          <div className="nist-grid">
            <NistItem name="IDENTIFY" title="You identified NovaTech's assets." done>
              You inspected assets and their CIA importance before anything else.
            </NistItem>
            <NistItem name="PROTECT" title="You added security controls." done>
              You chose: {controlNames}.
            </NistItem>
            <NistItem name="DETECT" title={hasMonitoring ? 'You watched for suspicious activity.' : 'You ran without detection.'} done={hasMonitoring}>
              {hasMonitoring
                ? 'Logging and endpoint detection made the attack visible while it happened.'
                : 'No monitoring meant signs of the attack went unnoticed.'}
            </NistItem>
            <NistItem name="RESPOND" title={objectivesReached ? 'Response came too late.' : 'You responded early.'} done={!objectivesReached}>
              {objectivesReached
                ? 'Controls limited the attack, but the objective was still reached.'
                : 'Controls stopped the attack before its objective.'}
            </NistItem>
            <NistItem name="RECOVER" title={hasRecovery ? 'Recovery was ready.' : 'No recovery plan existed.'} done={hasRecovery}>
              {hasRecovery
                ? 'Backups let NovaTech restore after a worst case.'
                : 'Without backups, restoration depends on luck.'}
            </NistItem>
          </div>
        </section>

        <section className="stack-3">
          <span className="text-label muted">Scenario check · 4 short situations</span>
          <div className="stack-3">
            {QUIZ.map((q) => {
              const answered = quiz[q.id] !== undefined
              const isCorrect = quiz[q.id] === q.answer
              return (
                <div key={q.id} className="quiz">
                  <p className="quiz__scenario muted">{q.scenario}</p>
                  <p className="quiz__question">{q.question}</p>
                  <div className="quiz__options">
                    {q.options.map((opt, i) => {
                      const selected = quiz[q.id] === i
                      const isAnswer = i === q.answer
                      return (
                        <button
                          key={i}
                          type="button"
                          className={[
                            'quiz__opt',
                            selected ? ' is-on' : '',
                            answered && selected && !isCorrect ? ' is-wrong' : '',
                            answered && isAnswer ? ' is-right' : '',
                          ].join(' ')}
                          onClick={() => onAnswer(q.id, i)}
                          aria-pressed={selected}
                        >
                          <span className="quiz__opt-key">{String.fromCharCode(65 + i)}</span>
                          {opt}
                          {answered && isAnswer ? <Check size={14} strokeWidth={2} aria-hidden className="quiz__opt-icon" /> : null}
                          {selected && !isCorrect ? <X size={14} strokeWidth={2} aria-hidden className="quiz__opt-icon" /> : null}
                        </button>
                      )
                    })}
                  </div>
                  {answered ? (
                    <p className={isCorrect ? 'quiz__feedback is-good' : 'quiz__feedback is-bad'}>
                      {isCorrect ? 'Correct. ' : 'Not quite. '}
                      {q.why}
                    </p>
                  ) : null}
                </div>
              )
            })}
          </div>
        </section>
      </div>
    </StepFrame>
  )
}

const CONTROL_NAME: Record<ControlId, string> = {
  mfa: 'MFA',
  email: 'Email Security',
  awareness: 'Security Awareness',
  patch: 'Patch Management',
  edr: 'EDR',
  firewall: 'Firewall',
  segmentation: 'Network Segmentation',
  least: 'Least Privilege',
  logging: 'Logging & Monitoring',
  backups: 'Backups',
}
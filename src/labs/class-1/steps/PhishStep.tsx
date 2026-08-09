import { useState } from 'react'
import { Mail } from 'lucide-react'
import { PHISH_ATTACHMENTS, PHISH_SENDERS, PHISH_SUBJECTS, phishRealism, PHISH_SUCCESS_REALISM } from '../engine'
import { StepFrame, Callout } from '../components/StepFrame'
import { Button } from '../../../design-system/Button'
import type { PhishChoice } from '../types'

interface PhishStepProps {
  phish: PhishChoice
  onPhish: (p: PhishChoice) => void
  onContinue: () => void
}

interface Opt {
  id: string
  label: string
}

function ChoiceGroup({
  label,
  options,
  value,
  onChange,
}: {
  label: string
  options: Opt[]
  value: string
  onChange: (v: string) => void
}) {
  return (
    <div className="choice-group">
      <span className="text-label muted">{label}</span>
      <div className="choice-group__buttons">
        {options.map((opt) => (
          <button
            key={opt.id}
            type="button"
            className={`choice${value === opt.id ? ' is-on' : ''}`}
            onClick={() => onChange(opt.id)}
            aria-pressed={value === opt.id}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  )
}

export function PhishStep({ phish, onPhish, onContinue }: PhishStepProps) {
  const [result, setResult] = useState<'ok' | 'fail' | null>(null)
  const realism = phishRealism(phish)
  const success = realism >= PHISH_SUCCESS_REALISM

  const send = () => setResult(success ? 'ok' : 'fail')

  return (
    <StepFrame
      kicker="Step 03 · Initial access (Delivery)"
      phase="attacker"
      title="Alice is your way in."
      guidance="Reconnaissance showed you who works at NovaTech. Craft a phishing email convincing enough for Alice to open."
      footer={
        <div className="step-footer">
          {result === 'ok' ? (
            <Button onClick={onContinue}>Continue</Button>
          ) : result === 'fail' ? (
            <span className="muted" style={{ fontSize: 13 }}>
              Alice reported the message to IT. Improve the realism and send again.
            </span>
          ) : null}
        </div>
      }
    >
      <div className="phish">
        <div className="phish__build stack-4">
          <ChoiceGroup
            label="From address"
            options={PHISH_SENDERS.map((s) => ({ id: s.id, label: s.address }))}
            value={phish.sender}
            onChange={(v) => onPhish({ ...phish, sender: v as PhishChoice['sender'] })}
          />
          <ChoiceGroup
            label="Subject"
            options={PHISH_SUBJECTS.map((s) => ({ id: s.id, label: s.text }))}
            value={phish.subject}
            onChange={(v) => onPhish({ ...phish, subject: v as PhishChoice['subject'] })}
          />
          <ChoiceGroup
            label="Attachment"
            options={PHISH_ATTACHMENTS.map((s) => ({ id: s.id, label: s.text }))}
            value={phish.attachment}
            onChange={(v) => onPhish({ ...phish, attachment: v as PhishChoice['attachment'] })}
          />

          <div className="realism">
            <div className="row-between">
              <span className="text-label muted">Convincing?</span>
              <span className="realism__score text-mono">{realism} / 3</span>
            </div>
            <div className="realism__dots" aria-hidden>
              {[0, 1, 2].map((i) => (
                <span key={i} className={`realism__dot${i < realism ? ' is-filled' : ''}`} />
              ))}
            </div>
          </div>

          <Button onClick={send} style={{ width: '100%' }}>
            Send to Alice
          </Button>
        </div>

        <div className="phish__preview">
          <div className="email-preview">
            <div className="email-preview__head row">
              <Mail size={15} strokeWidth={1.5} aria-hidden className="muted" />
              <span className="text-label muted">Message preview</span>
            </div>
            <dl className="email-preview__rows">
              <div className="email-preview__row">
                <dt>From</dt>
                <dd className="text-mono">{PHISH_SENDERS.find((s) => s.id === phish.sender)?.address}</dd>
              </div>
              <div className="email-preview__row">
                <dt>To</dt>
                <dd className="text-mono">alice@novatech.example</dd>
              </div>
              <div className="email-preview__row">
                <dt>Subject</dt>
                <dd>{PHISH_SUBJECTS.find((s) => s.id === phish.subject)?.text}</dd>
              </div>
              {PHISH_ATTACHMENTS.find((s) => s.id === phish.attachment)?.id === 'invoice' ? (
                <div className="email-preview__row">
                  <dt>Attached</dt>
                  <dd>invoice-nov.pdf</dd>
                </div>
              ) : null}
            </dl>
          </div>

          {result === 'ok' ? (
            <Callout label="Initial access obtained">
              <p>
                Alice opened the attachment and entered her credentials. The stolen password
                works. You are inside NovaTech.
              </p>
            </Callout>
          ) : result === 'fail' ? (
            <Callout label="The attack failed here" tone="neutral">
              <p className="muted">
                Alice recognised the message as suspicious and reported it. Not every phishing
                email works. How believable the message is decides.
              </p>
            </Callout>
          ) : null}
        </div>
      </div>
    </StepFrame>
  )
}
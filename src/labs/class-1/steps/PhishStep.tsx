import { useState } from 'react'
import { Mail } from 'lucide-react'
import { PHISH_ATTACHMENTS, PHISH_SENDERS, PHISH_SUBJECTS, phishRealism, PHISH_SUCCESS_REALISM } from '../engine'
import { StepFrame, Callout } from '../components/StepFrame'
import { Button } from '../../../design-system/Button'
import { useI18n } from '../../../i18n'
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
  const { t } = useI18n()
  const [result, setResult] = useState<'ok' | 'fail' | null>(null)
  const realism = phishRealism(phish)
  const success = realism >= PHISH_SUCCESS_REALISM

  const send = () => setResult(success ? 'ok' : 'fail')

  return (
    <StepFrame
      kicker={t('steps.phish.kicker')}
      phase="attacker"
      title={t('steps.phish.title')}
      guidance={t('steps.phish.guidance')}
      footer={
        <div className="step-footer">
          {result === 'ok' ? (
            <Button onClick={onContinue}>{t('common.continue')}</Button>
          ) : result === 'fail' ? (
            <span className="muted" style={{ fontSize: 'var(--text-label)' }}>
              {t('steps.phish.failedFooter')}
            </span>
          ) : null}
        </div>
      }
    >
      <div className="phish">
        <div className="phish__build stack-4">
          <ChoiceGroup
            label={t('steps.phish.sender')}
            options={PHISH_SENDERS.map((s) => ({ id: s.id, label: s.address }))}
            value={phish.sender}
            onChange={(v) => onPhish({ ...phish, sender: v as PhishChoice['sender'] })}
          />
          <ChoiceGroup
            label={t('steps.phish.subject')}
            options={PHISH_SUBJECTS.map((s) => ({ id: s.id, label: t(s.textKey) }))}
            value={phish.subject}
            onChange={(v) => onPhish({ ...phish, subject: v as PhishChoice['subject'] })}
          />
          <ChoiceGroup
            label={t('steps.phish.attachment')}
            options={PHISH_ATTACHMENTS.map((s) => ({ id: s.id, label: t(s.textKey) }))}
            value={phish.attachment}
            onChange={(v) => onPhish({ ...phish, attachment: v as PhishChoice['attachment'] })}
          />

          <div className="realism">
            <div className="row-between">
              <span className="text-label muted">{t('steps.phish.convincing')}</span>
              <span className="realism__score text-mono">{t('steps.phish.realism', { n: realism })}</span>
            </div>
            <div className="realism__dots" aria-hidden>
              {[0, 1, 2].map((i) => (
                <span key={i} className={`realism__dot${i < realism ? ' is-filled' : ''}`} />
              ))}
            </div>
          </div>

          <Button onClick={send} style={{ width: '100%' }}>
            {t('steps.phish.sendToAlice')}
          </Button>
        </div>

        <div className="phish__preview">
          <div className="email-preview">
            <div className="email-preview__head row">
              <Mail size={15} strokeWidth={1.5} aria-hidden className="muted" />
              <span className="text-label muted">{t('steps.phish.preview')}</span>
            </div>
            <dl className="email-preview__rows">
              <div className="email-preview__row">
                <dt>{t('steps.phish.from')}</dt>
                <dd className="text-mono">{PHISH_SENDERS.find((s) => s.id === phish.sender)?.address}</dd>
              </div>
              <div className="email-preview__row">
                <dt>{t('steps.phish.to')}</dt>
                <dd className="text-mono">alice@novatech.example</dd>
              </div>
              <div className="email-preview__row">
                <dt>{t('steps.phish.subjectLabel')}</dt>
                <dd>{t(PHISH_SUBJECTS.find((s) => s.id === phish.subject)?.textKey ?? '')}</dd>
              </div>
              {PHISH_ATTACHMENTS.find((s) => s.id === phish.attachment)?.id === 'invoice' ? (
                <div className="email-preview__row">
                  <dt>{t('steps.phish.attached')}</dt>
                  <dd>{t('steps.phish.invoiceFile')}</dd>
                </div>
              ) : null}
            </dl>
          </div>

          {result === 'ok' ? (
            <Callout label={t('steps.phish.accessCallout')}>
              <p>{t('steps.phish.accessBody')}</p>
            </Callout>
          ) : result === 'fail' ? (
            <Callout label={t('steps.phish.failCallout')} tone="neutral">
              <p className="muted">{t('steps.phish.failBody')}</p>
            </Callout>
          ) : null}
        </div>
      </div>
    </StepFrame>
  )
}
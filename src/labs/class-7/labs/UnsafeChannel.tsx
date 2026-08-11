import { useState } from 'react'
import { ArrowRight, Send } from 'lucide-react'
import { LabFrame, Callout } from '../components/LabFrame'
import { Button } from '../../../design-system/Button'
import { Status } from '../../../design-system/Status'
import { useClass7Copy } from '../copy'
import { useI18n } from '../../../i18n'
import { sendMessage, checkChannelAnswer } from '../logic/channel'
import type { AttackerAction, SecurityProperty } from '../logic/channel'
import type { Lab7Action, Lab7State } from '../types'

const ATTACKER_ACTIONS: { key: AttackerAction; labelKey: string }[] = [
  { key: 'observe', labelKey: 'c7.unsafe.observe' },
  { key: 'modify', labelKey: 'c7.unsafe.modify' },
  { key: 'block', labelKey: 'c7.unsafe.block' },
]

const SEC_PROPS: { key: SecurityProperty; labelKey: string }[] = [
  { key: 'confidentiality', labelKey: 'c7.unsafe.missingOpts.confidentiality' },
  { key: 'integrity', labelKey: 'c7.unsafe.missingOpts.integrity' },
  { key: 'authentication', labelKey: 'c7.unsafe.missingOpts.authentication' },
]

interface Props {
  num: number
  isDone: boolean
  state: Lab7State
  dispatch: (a: Lab7Action) => void
  onComplete: () => void
}

export function UnsafeChannel({ num, isDone, dispatch, onComplete }: Props) {
  const { t } = useI18n()
  const { labs } = useClass7Copy()
  const lab = labs[num - 1]

  const [phase, setPhase] = useState<1 | 2>(1)
  const [message, setMessage] = useState('')
  const [modifiedMsg, setModifiedMsg] = useState('')
  const [attackerAction, setAttackerAction] = useState<AttackerAction>('observe')
  const [result, setResult] = useState<ReturnType<typeof sendMessage> | null>(null)
  const [sent, setSent] = useState(false)

  const [selectedProps, setSelectedProps] = useState<Set<SecurityProperty>>(new Set())
  const [propCheckResult, setPropCheckResult] = useState<ReturnType<typeof checkChannelAnswer> | null>(null)
  const [propDispatched, setPropDispatched] = useState(false)

  const handleSend = () => {
    if (!message.trim()) return
    const r = sendMessage('plaintext', message, attackerAction, modifiedMsg || undefined)
    setResult(r)
    setSent(true)
  }

  const toggleProp = (prop: SecurityProperty) => {
    if (propCheckResult?.correct || isDone) return
    setSelectedProps((prev) => {
      const next = new Set(prev)
      if (next.has(prop)) next.delete(prop)
      else next.add(prop)
      return next
    })
  }

  const handlePropCheck = () => {
    const cr = checkChannelAnswer([...selectedProps])
    setPropCheckResult(cr)
    if (cr.correct && !propDispatched) {
      dispatch({ type: 'ADD_CHANNEL', ok: true })
      setPropDispatched(true)
    }
  }

  return (
    <LabFrame kicker={lab.kicker} title={lab.title} guidance={lab.guidance} completed={isDone}>
      <div className="stack-5">

        {!sent ? (
          <Callout tone="neutral" label="Step 1 of 2: Send an unsafe message">
            <p className="muted">Type any message below. Pick an attacker mode: Observe (Eve reads it), Modify (Eve changes it), or Block (Eve stops it). Then click Send.</p>
          </Callout>
        ) : phase === 1 ? (
          <Callout tone="neutral" label="Message sent. Now see the result below.">
            <p className="muted">Scroll down and click "Next phase" to identify what security properties are missing.</p>
          </Callout>
        ) : (
          <Callout tone="neutral" label="Step 2 of 2: Identify missing security properties">
            <p className="muted">Plaintext communication provides NONE of these guarantees. Check ALL THREE boxes and click "Submit answer".</p>
          </Callout>
        )}

        {phase === 1 ? (
          <>
            <div className="c2-panel">
              <label className="field">
                <span className="text-label">{t('c7.unsafe.messageLabel')}</span>
                <input className="input" type="text" value={message} onChange={(e) => setMessage(e.target.value)}
                  placeholder={t('c7.unsafe.messagePlaceholder')} disabled={sent || isDone}
                  onKeyDown={(e) => { if (e.key === 'Enter') handleSend() }} />
              </label>

              <div style={{ marginTop: 'var(--space-3)' }}>
                <span className="text-label">{t('c7.unsafe.attackerLabel')}</span>
                <div className="c4-pool" style={{ marginTop: 'var(--space-2)' }}>
                  {ATTACKER_ACTIONS.map((a) => (
                    <button key={a.key} type="button"
                      className={`c4-pool__item${attackerAction === a.key ? ' is-taken' : ''}`}
                      onClick={() => setAttackerAction(a.key)} disabled={sent || isDone}
                      aria-pressed={attackerAction === a.key}>
                      {t(a.labelKey)}
                    </button>
                  ))}
                </div>
              </div>

              {attackerAction === 'modify' ? (
                <label className="field" style={{ marginTop: 'var(--space-2)' }}>
                  <span className="text-label muted">Eve changes message to:</span>
                  <input className="input" type="text" value={modifiedMsg}
                    onChange={(e) => setModifiedMsg(e.target.value)}
                    placeholder={t('c7.unsafe.modifiedPlaceholder')} disabled={sent || isDone} />
                </label>
              ) : null}

              <div className="row" style={{ marginTop: 'var(--space-3)' }}>
                <Button onClick={handleSend} disabled={!message.trim() || sent || isDone}>
                  <Send size={14} strokeWidth={1.75} aria-hidden />{t('c7.unsafe.sendBtn')}
                </Button>
              </div>
            </div>

            {sent && result ? (
              <div className="c2-panel">
                <span className="text-label">{t('c7.unsafe.channelTitle')}</span>
                <div className="c6-mission__topology" style={{ marginTop: 'var(--space-2)' }}>
                  <div className="c6-mission__zone c6-mission__zone--internal"><span className="text-label">ALICE</span></div>
                  <span className="muted">→</span>
                  <div className="c6-mission__zone c6-mission__zone--internet"><span className="text-label">EVE</span></div>
                  <span className="muted">→</span>
                  <div className="c6-mission__zone c6-mission__zone--internal"><span className="text-label">SERVER</span></div>
                </div>

                <div className="stack-2" style={{ marginTop: 'var(--space-3)' }}>
                  <div className="c6-state__row">
                    <span className="text-label">{t('c7.unsafe.attackerView')}:</span>
                    <span className="text-mono accent-text">{result.attackerView}</span>
                  </div>
                  <div className="c6-state__row">
                    <span className="text-label">{t('c7.unsafe.delivered')}:</span>
                    <span className={result.delivered ? 'tag tag--accent' : 'tag tag--neutral'}>
                      {result.delivered ? t('c7.unsafe.yes') : t('c7.unsafe.no')}
                    </span>
                  </div>
                  {result.tamperDetected ? (
                    <div className="c6-state__row">
                      <span className="text-label">{t('c7.unsafe.tamper')}:</span>
                      <span className="tag tag--neutral">{t('c7.unsafe.tamperDetected')}</span>
                    </div>
                  ) : null}
                </div>
              </div>
            ) : null}

            {sent ? (
              <div className="row">
                <Button onClick={() => setPhase(2)}>{t('c7.unsafe.nextPhase')}<ArrowRight size={16} strokeWidth={1.75} aria-hidden /></Button>
              </div>
            ) : null}
          </>
        ) : (
          <>
            <div className="c2-panel">
              <span className="text-label">{t('c7.unsafe.missingTitle')}</span>
              <p className="muted" style={{ marginTop: 'var(--space-2)' }}>{t('c7.unsafe.missingLead')}</p>
              <p className="muted" style={{ marginTop: 4, fontSize: 12 }}>
                Click all three items below. All of them are missing from plaintext communication. {selectedProps.size} of 3 selected.
              </p>
              <div className="stack-2" style={{ marginTop: 'var(--space-2)' }}>
                {SEC_PROPS.map((p) => (
                  <button key={p.key} type="button"
                    className={`c2-options__btn${selectedProps.has(p.key) ? ' is-correct' : ''}`}
                    onClick={() => toggleProp(p.key)}
                    disabled={propCheckResult?.correct || isDone}
                    aria-pressed={selectedProps.has(p.key)}>
                    {selectedProps.has(p.key) ? '✓ ' : ''}{t(p.labelKey)}
                  </button>
                ))}
              </div>
              <div className="row" style={{ marginTop: 'var(--space-3)' }}>
                <Button onClick={handlePropCheck} disabled={selectedProps.size < 3 || isDone}>
                  Submit answer ({selectedProps.size}/3)
                </Button>
              </div>
            </div>

            {propCheckResult ? (
              propCheckResult.correct ? (
                <Status tone="accent" icon="check">{t('c7.unsafe.propsCorrect')}</Status>
              ) : (
                <Status tone="neutral" icon="info">{t('c7.unsafe.propsIncomplete')}</Status>
              )
            ) : null}

            {propCheckResult?.correct ? (
              <div className="row">
                <Button onClick={onComplete}>{t('c7.common.continue')}<ArrowRight size={16} strokeWidth={1.75} aria-hidden /></Button>
              </div>
            ) : null}
          </>
        )}
      </div>
    </LabFrame>
  )
}
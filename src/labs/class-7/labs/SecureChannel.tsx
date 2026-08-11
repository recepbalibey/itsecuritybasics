import { useState } from 'react'
import { ArrowRight, Send, Lock } from 'lucide-react'
import { LabFrame, Callout } from '../components/LabFrame'
import { Button } from '../../../design-system/Button'
import { Status } from '../../../design-system/Status'
import { useClass7Copy } from '../copy'
import { useI18n } from '../../../i18n'
import { sendMessage } from '../logic/channel'
import type { ChannelMode } from '../logic/channel'
import type { Lab7Action, Lab7State } from '../types'

const TOGGLES: { key: string; mode: ChannelMode; labelKey: string; descKey: string }[] = [
  { key: 'encrypt', mode: 'encrypted', labelKey: 'c7.secure.encryptLabel', descKey: 'c7.secure.encryptDesc' },
  { key: 'integrity', mode: 'integrity', labelKey: 'c7.secure.integrityLabel', descKey: 'c7.secure.integrityDesc' },
  { key: 'auth', mode: 'authenticated', labelKey: 'c7.secure.authLabel', descKey: 'c7.secure.authDesc' },
]

interface Props {
  num: number
  isDone: boolean
  state: Lab7State
  dispatch: (a: Lab7Action) => void
  onComplete: () => void
}

export function SecureChannel({ num, isDone, dispatch, onComplete }: Props) {
  const { t } = useI18n()
  const { labs } = useClass7Copy()
  const lab = labs[num - 1]

  const [enabled, setEnabled] = useState<Set<string>>(new Set())
  const [message, setMessage] = useState('')
  const [result, setResult] = useState<ReturnType<typeof sendMessage> | null>(null)
  const [sent, setSent] = useState(false)
  const [allDone, setAllDone] = useState(false)
  const [dispatched, setDispatched] = useState(false)

  const toggle = (key: string) => {
    if (allDone || isDone) return
    setEnabled((prev) => {
      const next = new Set(prev)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
    setSent(false)
    setResult(null)
  }

  const getMode = (): ChannelMode => {
    if (enabled.has('auth')) return 'authenticated'
    if (enabled.has('integrity')) return 'integrity'
    if (enabled.has('encrypt')) return 'encrypted'
    return 'plaintext'
  }

  const handleSend = () => {
    if (!message.trim()) return
    const r = sendMessage(getMode(), message, 'modify', 'FAKE: Transfer $1000 to Eve')
    setResult(r)
    setSent(true)
    if (enabled.has('auth') && enabled.has('integrity') && enabled.has('encrypt')) {
      setAllDone(true)
      if (!dispatched) {
        dispatch({ type: 'ADD_CHANNEL', ok: true })
        setDispatched(true)
      }
    }
  }

  return (
    <LabFrame kicker={lab.kicker} title={lab.title} guidance={lab.guidance} completed={isDone}>
      <div className="stack-5">
        <Callout label={t('c7.secure.lead')}>
          <p className="muted">{t('c7.secure.desc')}</p>
        </Callout>

        <Callout tone="neutral" label="How it works">
          <p className="muted">Enable the three protection layers below. Send a message after each change. Eve's view changes as you add more protection. <strong>Enable all three, then send a message to complete.</strong></p>
        </Callout>

        <div className="c2-panel">
          <span className="text-label">{t('c7.secure.togglesLabel')}</span>
          <div className="stack-2" style={{ marginTop: 'var(--space-2)' }}>
            {TOGGLES.map((tg) => (
              <label key={tg.key} className="row" style={{ gap: 'var(--space-2)', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={enabled.has(tg.key)}
                  onChange={() => toggle(tg.key)}
                  disabled={allDone || isDone}
                />
                <span className="text-label">{t(tg.labelKey)}</span>
                <span className="muted">{t(tg.descKey)}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="c2-panel">
          <label className="field">
            <span className="text-label">{t('c7.unsafe.messageLabel')}</span>
            <input className="input" type="text" value={message} onChange={(e) => setMessage(e.target.value)}
              placeholder={t('c7.secure.messagePlaceholder')} disabled={sent || isDone}
              onKeyDown={(e) => { if (e.key === 'Enter') handleSend() }} />
          </label>
          <div className="row" style={{ marginTop: 'var(--space-2)' }}>
            <Button onClick={handleSend} disabled={!message.trim() || sent || isDone || enabled.size === 0}>
              <Send size={14} strokeWidth={1.75} aria-hidden />{t('c7.secure.sendBtn')}
            </Button>
          </div>
        </div>

        {sent && result ? (
          <div className="c2-panel">
            <span className="text-label">{t('c7.secure.resultTitle')}</span>

            <div className="c6-mission__topology" style={{ marginTop: 'var(--space-2)' }}>
              <div className="c6-mission__zone c6-mission__zone--internal">
                <span className="text-label">ALICE</span>
              </div>
              <span className="muted">→</span>
              <div className="c6-mission__zone c6-mission__zone--internet" style={{ borderColor: enabled.size >= 2 ? 'var(--color-accent)' : 'var(--color-warning)' }}>
                <span className="text-label">
                  {enabled.size >= 2 ? <Lock size={12} strokeWidth={1.5} aria-hidden /> : null}
                  EVE
                </span>
              </div>
              <span className="muted">→</span>
              <div className="c6-mission__zone c6-mission__zone--internal">
                <span className="text-label">SERVER</span>
              </div>
            </div>

            <div className="stack-2" style={{ marginTop: 'var(--space-3)' }}>
              <div className="c6-state__row">
                <span className="text-label">{t('c7.secure.mode')}:</span>
                <span className="tag tag--accent">{result.mode}</span>
              </div>
              <div className="c6-state__row">
                <span className="text-label">{t('c7.unsafe.attackerView')}:</span>
                <span className="mono">{result.attackerView}</span>
              </div>
              <div className="c6-state__row">
                <span className="text-label">{t('c7.secure.properties')}:</span>
                <span className="mono">{result.properties.length > 0 ? result.properties.join(', ') : t('c7.secure.none')}</span>
              </div>
              {result.tamperDetected ? (
                <Status tone="accent" icon="check">
                  {t('c7.secure.tamperBlocked')}
                </Status>
              ) : (
                <Status tone="neutral" icon="info">
                  {t('c7.secure.tamperNotDetected')}
                </Status>
              )}
            </div>
          </div>
        ) : null}

        {allDone ? (
          <Status tone="accent" icon="check">
            {t('c7.secure.allEnabled')}
          </Status>
        ) : sent ? (
          <Status tone="neutral" icon="info">
            {t('c7.secure.moreNeeded')}
          </Status>
        ) : null}

        {allDone ? (
          <div className="row">
            <Button onClick={onComplete}>
              {t('c7.common.continue')}
              <ArrowRight size={16} strokeWidth={1.75} aria-hidden />
            </Button>
          </div>
        ) : null}
      </div>
    </LabFrame>
  )
}

import { useState } from 'react'
import { ArrowRight, RefreshCw, Lock, Unlock } from 'lucide-react'
import { LabFrame, Callout, RuleLine } from '../components/LabFrame'
import { CryptoValue } from '../components/CryptoValue'
import { C2Expand } from '../components/Expand'
import { Button } from '../../../design-system/Button'
import { Status } from '../../../design-system/Status'
import { useClass2Copy } from '../copy'
import { useI18n } from '../../../i18n'
import { aesDecrypt, aesEncrypt, generateAesKey } from '../crypto/web'

interface SymmetricLabProps {
  num: number
  isDone: boolean
  onComplete: () => void
}

const KEY_SIZES = [
  { bits: 128, note: '2^128' },
  { bits: 192, note: '2^192' },
  { bits: 256, note: '2^256' },
]

export function SymmetricLab({ num, isDone, onComplete }: SymmetricLabProps) {
  const { t } = useI18n()
  const { labs } = useClass2Copy()
  const lab = labs[num - 1]

  const [message, setMessage] = useState('Meet me at 18:00.')
  const [keyHex, setKeyHex] = useState('')
  const [ivHex, setIvHex] = useState('')
  const [ctField, setCtField] = useState('')
  const [out, setOut] = useState<string | null>(null)
  const [tamperError, setTamperError] = useState(false)
  const [busy, setBusy] = useState<'gen' | 'enc' | 'dec' | null>(null)
  const [keysize, setKeysize] = useState<number>(256)
  const [encrypted, setEncrypted] = useState(false)
  const [decrypted, setDecrypted] = useState(false)
  const [tampered, setTampered] = useState(false)

  const completeOnce = () => {
    if (encrypted && decrypted && tampered && !isDone) onComplete()
  }

  const genKey = async () => {
    setBusy('gen')
    try {
      const k = await generateAesKey()
      setKeyHex(k)
      setCtField('')
      setIvHex('')
      setOut(null)
    } finally {
      setBusy(null)
    }
  }

  const encrypt = async () => {
    if (!keyHex || !message) return
    setBusy('enc')
    try {
      const res = await aesEncrypt(message, keyHex)
      setIvHex(res.ivHex)
      setCtField(res.ctHex)
      setOut(null)
      setTamperError(false)
      setEncrypted(true)
    } catch {
      setOut(null)
    } finally {
      setBusy(null)
    }
  }

  const decrypt = async () => {
    if (!keyHex || !ivHex || !ctField) return
    setBusy('dec')
    try {
      const plain = await aesDecrypt(keyHex, ivHex, ctField)
      setOut(plain)
      setTamperError(false)
      setDecrypted(true)
    } catch {
      setOut(null)
      setTamperError(true)
      setTampered(true)
    } finally {
      setBusy(null)
    }
  }

  return (
    <LabFrame kicker={lab.kicker} title={lab.title} guidance={lab.guidance} completed={isDone}>
      <div className="stack-5">
<Callout label={t('c2.sym.question')}>
            <p className="muted">{t('c2.sym.questionBody')}</p>
          </Callout>

          <Callout tone="neutral" label="How to complete: 4 steps">
            <p className="muted">1. Generate a key, 2. Encrypt a message, 3. Decrypt it back, 4. Edit the ciphertext and try to decrypt again (tampering must be detected). Do all four and the lab completes.</p>
          </Callout>

        <div className="grid-2">
          <label className="field">
            <span className="text-label muted">{t('c2.sym.messageLabel')}</span>
            <textarea
              className="input input--area"
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              aria-label={t('c2.sym.messageLabel')}
            />
          </label>

          <div className="stack-3">
            <div className="field">
              <span className="text-label muted">{t('c2.sym.keyLabel')}</span>
              <div className="row">
                <Button variant="secondary" size="sm" onClick={genKey} loading={busy === 'gen'}>
                  <RefreshCw size={15} strokeWidth={1.75} aria-hidden />
                  {t('c2.sym.genKey')}
                </Button>
                {keyHex ? <Status tone="accent" icon="check">{t('c2.sym.keyReady')}</Status> : null}
              </div>
            </div>
            {keyHex ? <CryptoValue label={t('c2.sym.keyValue')} value={keyHex} /> : null}
            <p className="muted" style={{ fontSize: 'var(--text-label)' }}>{t('c2.sym.keySizeNote')}</p>
          </div>
        </div>

        <div className="row">
          <Button onClick={encrypt} loading={busy === 'enc'} disabled={!keyHex || !message} success={encrypted}>
            <Lock size={16} strokeWidth={1.75} aria-hidden />
            {t('c2.cipher.encryptBtn')}
          </Button>
          <Button variant="secondary" onClick={decrypt} loading={busy === 'dec'} disabled={!ctField} success={decrypted}>
            <Unlock size={16} strokeWidth={1.75} aria-hidden />
            {t('c2.cipher.decryptBtn')}
          </Button>
        </div>

        {ivHex ? <CryptoValue label={t('c2.sym.nonceLabel')} value={ivHex} /> : null}

        {encrypted ? (
          <div className="stack-2">
            <span className="text-label muted">{t('c2.sym.ctEditHint')}</span>
            <input
              className="input input--mono"
              value={ctField}
              onChange={(e) => setCtField(e.target.value)}
              spellCheck={false}
              dir="ltr"
              aria-label={t('c2.sym.ciphertext')}
            />
          </div>
        ) : null}

        {out ? (
          <div className="c2-result">
            <Status tone="accent" icon="check">
              {t('c2.sym.decryptOk', { out })}
            </Status>
          </div>
        ) : null}

        {tamperError ? (
          <div className="c2-result c2-result--error">
            <Status tone="blocked" icon="alert">
              {t('c2.sym.tamperMsg')}
            </Status>
            <Callout tone="neutral" label={t('c2.sym.tamperLabel')}>
              <p className="muted">{t('c2.sym.tamperBody')}</p>
            </Callout>
          </div>
        ) : null}

        {encrypted ? (
          <Callout tone="neutral" label={t('c2.sym.tryTamper')}>
            <p className="muted">{t('c2.sym.tryTamperBody')}</p>
          </Callout>
        ) : null}

        <C2Expand label={t('c2.sym.whatLabel')}>
          <ul className="c2-list">
            <li className="c2-list__item">{t('c2.sym.whatNonce')}</li>
            <li className="c2-list__item">{t('c2.sym.whatTag')}</li>
            <li className="c2-list__item">{t('c2.sym.whatKey')}</li>
          </ul>
        </C2Expand>

        <C2Expand label={t('c2.sym.techLabel')}>
          <pre className="c2-tech">{t('c2.sym.techBody')}</pre>
        </C2Expand>

        <RuleLine>{t('c2.sym.authenticatedNote')}</RuleLine>

        {encrypted && decrypted && tampered ? (
          <div className="completion completion--compact">
            <span className="text-section">{t('c2.sym.labDone')}</span>
            <p className="muted">{t('c2.sym.labDoneBody')}</p>
            <div className="row">
              <Button onClick={completeOnce}>
                {t('common.continue')}
                <ArrowRight size={16} strokeWidth={1.75} aria-hidden />
              </Button>
            </div>
          </div>
        ) : null}

        <div className="c2-panel">
          <span className="text-label">{t('c2.sym.keysizeTitle')}</span>
          <p className="muted">{t('c2.sym.keysizeLead')}</p>
          <div className="c2-keysizes">
            {KEY_SIZES.map((k) => (
              <button
                key={k.bits}
                type="button"
                className={`c2-keysizes__card${keysize === k.bits ? ' is-active' : ''}`}
                onClick={() => setKeysize(k.bits)}
                aria-pressed={keysize === k.bits}
              >
                <span className="c2-keysizes__bits">AES-{k.bits}</span>
                <span className="c2-keysizes__count text-mono">{k.note}</span>
              </button>
            ))}
          </div>
          <RuleLine>{t('c2.sym.keysizeRule')}</RuleLine>
          <Callout tone="neutral" label={t('c2.sym.exponential')}>
            <p className="muted">{t('c2.sym.exponentialBody')}</p>
          </Callout>
        </div>
      </div>
    </LabFrame>
  )
}
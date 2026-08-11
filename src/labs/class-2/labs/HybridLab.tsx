import { useRef, useState } from 'react'
import { ArrowRight, Play, Check, KeyRound, Lock } from 'lucide-react'
import { LabFrame, Callout, RuleLine } from '../components/LabFrame'
import { CryptoValue } from '../components/CryptoValue'
import { Button } from '../../../design-system/Button'
import { Status } from '../../../design-system/Status'
import { useClass2Copy } from '../copy'
import { useI18n } from '../../../i18n'
import { hybridDecrypt, hybridEncrypt, rsaGenerate, type HybridCipher, type RsaKeyPair } from '../crypto/web'

interface HybridLabProps {
  num: number
  isDone: boolean
  onComplete: () => void
}

const STEP_KEYS = ['s1', 's2', 's3', 's4', 's5', 's6']

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

export function HybridLab({ num, isDone, onComplete }: HybridLabProps) {
  const { t } = useI18n()
  const { labs } = useClass2Copy()
  const lab = labs[num - 1]

  const [message, setMessage] = useState('This is a longer confidential message that should be sent efficiently.')
  const [keyPair, setKeyPair] = useState<RsaKeyPair | null>(null)
  const [cipher, setCipher] = useState<HybridCipher | null>(null)
  const [out, setOut] = useState<string | null>(null)
  const [step, setStep] = useState(0)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState(false)
  const done = useRef(false)

  const completeOnce = () => {
    if (out !== null && !done.current && !isDone) {
      done.current = true
      onComplete()
    }
  }

  const run = async () => {
    setBusy(true)
    setErr(false)
    setOut(null)
    setCipher(null)
    try {
      let pair = keyPair
      if (!pair) {
        setStep(0)
        pair = await rsaGenerate()
        setKeyPair(pair)
      }
      setStep(1)
      await wait(350)
      const c = await hybridEncrypt(message, pair.publicJwk)
      setCipher(c)
      setStep(4)
      await wait(400)
      const plain = await hybridDecrypt(c, pair.privateJwk)
      setOut(plain)
      setStep(6)
      completeOnce()
    } catch {
      setErr(true)
    } finally {
      setBusy(false)
    }
  }

  return (
    <LabFrame kicker={lab.kicker} title={lab.title} guidance={lab.guidance} completed={isDone}>
      <div className="stack-5">
        <Callout label={t('c2.hybrid.question')}>
          <p className="muted">{t('c2.hybrid.questionBody')}</p>
        </Callout>

        <div className="grid-2">
          <div className="c2-primitive c2-primitive--asym">
            <span className="text-label">{t('c2.hybrid.asymTitle')}</span>
            <p className="muted">{t('c2.hybrid.asymBody')}</p>
            <span className="tag tag--accent">{t('c2.hybrid.asymTag')}</span>
          </div>
          <div className="c2-primitive c2-primitive--sym">
            <span className="text-label">{t('c2.hybrid.symTitle')}</span>
            <p className="muted">{t('c2.hybrid.symBody')}</p>
            <span className="tag tag--accent">{t('c2.hybrid.symTag')}</span>
          </div>
        </div>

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

        <div className="row">
          <Button onClick={run} loading={busy} disabled={!message}>
            <Play size={16} strokeWidth={1.75} aria-hidden />
            {t('c2.hybrid.runSequence')}
          </Button>
        </div>

        {err ? <Status tone="blocked" icon="alert">{t('c2.hybrid.err')}</Status> : null}

        <ol className="c2-steps">
          {STEP_KEYS.map((k, i) => {
            const s = i + 1
            const doneStep = step > s
            const current = step === s
            return (
              <li
                key={k}
                className={`c2-steps__item${doneStep ? ' is-done' : ''}${current ? ' is-current' : ''}`}
                aria-current={current ? 'step' : undefined}
              >
                <span aria-hidden className="c2-steps__mark">
                  {doneStep ? <Check size={14} strokeWidth={2} /> : String(s).padStart(2, '0')}
                </span>
                <span className="c2-steps__body">
                  <span className="c2-steps__label">{t(`c2.hybrid.steps.${k}.label`)}</span>
                  {step > s ? (
                    <span className="c2-steps__result text-mono">{t(`c2.hybrid.steps.${k}.result`)}</span>
                  ) : null}
                </span>
              </li>
            )
          })}
        </ol>

        {cipher ? (
          <div className="stack-3">
            <CryptoValue label={t('c2.hybrid.wrappedKey')} value={cipher.wrappedKey} />
            <CryptoValue label={t('c2.hybrid.ivLabel')} value={cipher.ivHex} />
            <CryptoValue label={t('c2.hybrid.ctLabel')} value={cipher.ctHex} />
          </div>
        ) : null}

        {out !== null ? (
          <div className="c2-result">
            <Status tone="accent" icon="check">
              {t('c2.hybrid.bobDecrypts', { out })}
            </Status>
            <Callout tone="neutral" label={t('c2.hybrid.split')}>
              <p className="muted">{t('c2.hybrid.splitBody')}</p>
            </Callout>
            <div className="row">
              <Button onClick={completeOnce}>
                {t('common.continue')}
                <ArrowRight size={16} strokeWidth={1.75} aria-hidden />
              </Button>
            </div>
          </div>
        ) : null}

        <div className="c2-panel">
          <span className="text-label">{t('c2.hybrid.realTitle')}</span>
          <div className="c2-tags">
            {['tls', 'vpn', 'messaging', 'disk', 'cloud'].map((r) => (
              <span key={r} className="tag">{t(`c2.hybrid.real.${r}`)}</span>
            ))}
          </div>
          <RuleLine>{t('c2.hybrid.realNote')}</RuleLine>
        </div>

        <Callout tone="neutral" label={t('c2.hybrid.iconsNote')}>
          <p className="muted">
            <KeyRound size={14} strokeWidth={1.75} aria-hidden style={{ verticalAlign: '-2px' }} />{' '}
            {t('c2.hybrid.protectsKey')} · <Lock size={14} strokeWidth={1.75} aria-hidden style={{ verticalAlign: '-2px' }} />{' '}
            {t('c2.hybrid.protectsData')}
          </p>
        </Callout>
      </div>
    </LabFrame>
  )
}
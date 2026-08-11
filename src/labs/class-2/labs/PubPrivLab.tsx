import { useEffect, useState } from 'react'
import { KeyRound, RefreshCw, Check, Users } from 'lucide-react'
import { LabFrame, Callout, RuleLine } from '../components/LabFrame'
import { C2Expand } from '../components/Expand'
import { Button } from '../../../design-system/Button'
import { Status } from '../../../design-system/Status'
import { useClass2Copy } from '../copy'
import { useI18n } from '../../../i18n'
import { toyDiffieHellman, toyRsaDecrypt, toyRsaEncrypt, toyRsaGenerate, type ToyRsaKeys } from '../crypto/toy'

interface PubPrivLabProps {
  num: number
  isDone: boolean
  onComplete: () => void
}

export function PubPrivLab({ num, isDone, onComplete }: PubPrivLabProps) {
  const { labs } = useClass2Copy()
  const lab = labs[num - 1]
  const [rsaDone, setRsaDone] = useState(false)
  const [dhDone, setDhDone] = useState(false)

  const completeOnce = () => {
    if (rsaDone && dhDone && !isDone) onComplete()
  }

  return (
    <LabFrame kicker={lab.kicker} title={lab.title} guidance={lab.guidance} completed={isDone}>
      <div className="stack-5">
        <Callout tone="neutral" label="How to complete: 2 experiments">
          <p className="muted">1. Generate an RSA key pair and encrypt/decrypt a message, 2. Run the Diffie-Hellman key exchange. Both must be completed.</p>
        </Callout>
        <KeyPairVisual />
        <ToyRsaSection onRoundTrip={() => { setRsaDone(true); completeOnce() }} />
        <RealVsToy />
        <DiffieHellmanSection onMatch={() => { setDhDone(true); completeOnce() }} />
      </div>
    </LabFrame>
  )
}

function KeyPairVisual() {
  const { t } = useI18n()
  const [shared, setShared] = useState(false)
  return (
    <div className="stack-3">
      <h3 className="text-section">{t('c2.keys.pairTitle')}</h3>
      <div className="c2-keypair">
        <div className="c2-keycard">
          <span className="c2-keycard__label text-label">{t('c2.keys.publicLabel')}</span>
          <code className="c2-keycard__value">MIIB…(public)</code>
          <Button variant="secondary" size="sm" onClick={() => setShared(true)}>
            <Users size={15} strokeWidth={1.75} aria-hidden />
            {t('c2.keys.sharePublic')}
          </Button>
          {shared ? <Status tone="accent" icon="check">{t('c2.keys.shared')}</Status> : null}
        </div>
        <div className="c2-keycard c2-keycard--secret">
          <span className="c2-keycard__label text-label">{t('c2.keys.privateLabel')}</span>
          <code className="c2-keycard__value">••••(private)</code>
          <Status tone="blocked" icon="off">{t('c2.keys.keepPrivate')}</Status>
        </div>
      </div>
      <Callout label={t('c2.keys.pairPoint')}>
        <p className="muted">{t('c2.keys.pairPointBody')}</p>
        <ul className="c2-list">
          <li className="c2-list__item">{t('c2.keys.whoEncrypt')}</li>
          <li className="c2-list__item">{t('c2.keys.whoDecrypt')}</li>
        </ul>
      </Callout>
    </div>
  )
}

function ToyRsaSection({ onRoundTrip }: { onRoundTrip: () => void }) {
  const { t } = useI18n()
  const [p, setP] = useState(5)
  const [q, setQ] = useState(11)
  const [keys, setKeys] = useState<ToyRsaKeys | null>(toyRsaGenerate(5, 11))
  const [msg, setMsg] = useState('12')
  const [ct, setCt] = useState<number | null>(null)
  const [back, setBack] = useState<number | null>(null)

  const m = Number(msg)

  const regenerate = () => {
    setKeys(toyRsaGenerate(p, q))
    setCt(null)
    setBack(null)
  }

  const encrypt = () => {
    if (!keys || Number.isNaN(m)) return
    setCt(toyRsaEncrypt(m, keys.e, keys.n))
    setBack(null)
  }

  const decrypt = () => {
    if (!keys || ct === null) return
    setBack(toyRsaDecrypt(ct, keys.d, keys.n))
  }

  const roundTrip = ct !== null && back !== null && back === m && m >= 0 && m < (keys?.n ?? 0)

  useEffect(() => {
    if (roundTrip) onRoundTrip()
  }, [roundTrip, onRoundTrip])

  return (
    <div className="stack-4 c2-pane">
      <div className="row-between">
        <h3 className="text-section">{t('c2.keys.rsaTitle')}</h3>
        <span className="tag tag--accent">{t('c2.keys.notSecure')}</span>
      </div>
      <p className="muted">{t('c2.keys.rsaLead')}</p>

      <div className="grid-2">
        <label className="field">
          <span className="text-label muted">p</span>
          <input className="input input--num" type="number" min={2} value={p} onChange={(e) => setP(Number(e.target.value))} aria-label="p" />
        </label>
        <label className="field">
          <span className="text-label muted">q</span>
          <input className="input input--num" type="number" min={2} value={q} onChange={(e) => setQ(Number(e.target.value))} aria-label="q" />
        </label>
      </div>

      <div className="row">
        <Button variant="secondary" size="sm" onClick={regenerate} disabled={!(p > 1 && q > 1 && p !== q)}>
          <RefreshCw size={15} strokeWidth={1.75} aria-hidden />
          {t('c2.keys.makeKeys')}
        </Button>
      </div>

      {keys ? (
        <div className="c2-math">
          <div className="c2-math__row"><span className="text-label muted">n = p × q</span><code className="c2-math__val">{keys.n}</code></div>
          <div className="c2-math__row"><span className="text-label muted">φ(n)</span><code className="c2-math__val">{keys.phi}</code></div>
          <div className="c2-math__row"><span className="text-label muted">{t('c2.keys.publicKey')}</span><code className="c2-math__val">{keys.publicKey}</code></div>
          <div className="c2-math__row"><span className="text-label muted">{t('c2.keys.privateKey')}</span><code className="c2-math__val">{keys.privateKey}</code></div>
        </div>
      ) : (
        <Status tone="blocked" icon="alert">{t('c2.keys.invalid')}</Status>
      )}

      {keys ? (
        <div className="grid-2">
          <label className="field">
            <span className="text-label muted">{t('c2.keys.msgLabel')}</span>
            <input className="input input--num" type="number" min={0} max={keys.n - 1} value={msg} onChange={(e) => setMsg(e.target.value)} aria-label={t('c2.keys.msgLabel')} />
          </label>
          <div className="field">
            <span className="text-label muted">&nbsp;</span>
            <div className="row">
              <Button onClick={encrypt} disabled={m >= keys.n}>
                <KeyRound size={16} strokeWidth={1.75} aria-hidden />
                {t('c2.cipher.encryptBtn')}
              </Button>
              <Button variant="secondary" onClick={decrypt} disabled={ct === null}>
                {t('c2.cipher.decryptBtn')}
              </Button>
            </div>
          </div>
        </div>
      ) : null}

      {ct !== null ? (
        <div className="c2-math">
          <div className="c2-math__row"><span className="text-label muted">{t('c2.keys.ciphertext')}</span><code className="c2-math__val">{ct}</code></div>
        </div>
      ) : null}
      {back !== null ? (
        <div className="c2-math">
          <div className="c2-math__row"><span className="text-label muted">{t('c2.keys.plaintext')}</span><code className="c2-math__val">{back}</code></div>
        </div>
      ) : null}

      {roundTrip ? (
        <div className="c2-result">
          <Status tone="accent" icon="check">{t('c2.keys.roundTrip', { m, back })}</Status>
        </div>
      ) : null}

      <C2Expand label={t('c2.keys.mathLabel')}>
        <pre className="c2-tech">{t('c2.keys.mathBody', { p, q, n: keys?.n ?? 0, phi: keys?.phi ?? 0, e: keys?.e ?? 0, d: keys?.d ?? 0 })}</pre>
      </C2Expand>

      <RuleLine>{t('c2.keys.toyNote')}</RuleLine>
    </div>
  )
}

function RealVsToy() {
  const { t } = useI18n()
  const rows: { key: string }[] = [
    { key: 'toyRsa' },
    { key: 'realRsa' },
    { key: 'aes' },
    { key: 'ecc' },
  ]
  return (
    <div className="stack-3">
      <h3 className="text-section">{t('c2.keys.compareTitle')}</h3>
      <div className="c2-compare">
        {rows.map((r) => (
          <div key={r.key} className="c2-compare__row">
            <span className="c2-compare__name">{t(`c2.keys.compare.${r.key}.name`)}</span>
            <span className="c2-compare__what muted">{t(`c2.keys.compare.${r.key}.what`)}</span>
          </div>
        ))}
      </div>
      <Callout tone="neutral" label={t('c2.keys.comparePoint')}>
        <p className="muted">{t('c2.keys.comparePointBody')}</p>
      </Callout>
    </div>
  )
}

function DiffieHellmanSection({ onMatch }: { onMatch: () => void }) {
  const { t } = useI18n()
  const [a, setA] = useState(6)
  const [b, setB] = useState(15)
  const p = 23
  const g = 5
  const result = toyDiffieHellman(p, g, a, b)

  return (
    <div className="stack-4 c2-pane">
      <div className="row-between">
        <h3 className="text-section">{t('c2.keys.dhTitle')}</h3>
        <span className="tag tag--accent">{t('c2.keys.dhToy')}</span>
      </div>
      <p className="muted">{t('c2.keys.dhLead', { p, g })}</p>

      <div className="grid-2">
        <label className="field">
          <span className="text-label muted">{t('c2.keys.aliceSecret')}</span>
          <input className="input input--num" type="number" min={2} max={p - 2} value={a} onChange={(e) => setA(Number(e.target.value))} aria-label={t('c2.keys.aliceSecret')} />
        </label>
        <label className="field">
          <span className="text-label muted">{t('c2.keys.bobSecret')}</span>
          <input className="input input--num" type="number" min={2} max={p - 2} value={b} onChange={(e) => setB(Number(e.target.value))} aria-label={t('c2.keys.bobSecret')} />
        </label>
      </div>

      <div className="c2-math">
        <div className="c2-math__row"><span className="text-label muted">{t('c2.keys.dhAliceSends')}</span><code className="c2-math__val">{result.A}</code></div>
        <div className="c2-math__row"><span className="text-label muted">{t('c2.keys.dhBobSends')}</span><code className="c2-math__val">{result.B}</code></div>
      </div>

      <div className="c2-math">
        <div className="c2-math__row"><span className="text-label muted">{t('c2.keys.dhObserver')}</span><code className="c2-math__val">p={p}, g={g}, A={result.A}, B={result.B}</code></div>
        <div className="c2-math__row"><span className="text-label muted">{t('c2.keys.dhObserverHidden')}</span><code className="c2-math__val">a={a}, b={b}</code></div>
      </div>

      <div className="c2-result">
        <Status tone="accent" icon="check">
          {t('c2.keys.dhShared', { s: result.shared })}
        </Status>
        {result.shared > 0 ? (
          <Button variant="ghost" size="sm" onClick={() => onMatch()}>
            {t('c2.keys.dhConfirmed')}
            <Check size={14} strokeWidth={2} aria-hidden />
          </Button>
        ) : null}
      </div>

      <RuleLine>{t('c2.keys.dhNote')}</RuleLine>
    </div>
  )
}
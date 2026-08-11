import { useState } from 'react'
import { ArrowRight, Check, PenLine, BadgeCheck, ShieldCheck } from 'lucide-react'
import { LabFrame, Callout, RuleLine } from '../components/LabFrame'
import { CryptoValue } from '../components/CryptoValue'
import { Button } from '../../../design-system/Button'
import { Status } from '../../../design-system/Status'
import { useClass2Copy } from '../copy'
import { useI18n } from '../../../i18n'
import { hmacSign, hmacVerify, ecdsaGenerate, ecdsaSign, ecdsaVerify, randomBytes, type EcdsaKeyPair } from '../crypto/web'

interface MacSigLabProps {
  num: number
  isDone: boolean
  onComplete: () => void
  onDecision: (correct: number) => void
}

const MAC_TABLE: { key: string; val: string }[] = [
  { key: 'secret', val: 'secretVal' },
  { key: 'verify', val: 'verifyVal' },
  { key: 'integrity', val: 'yes' },
  { key: 'auth', val: 'yes' },
  { key: 'publicVerify', val: 'no' },
  { key: 'typical', val: 'typicalVal' },
]

export function MacSigLab({ num, isDone, onComplete, onDecision }: MacSigLabProps) {
  const { labs } = useClass2Copy()
  const lab = labs[num - 1]

  const [hmacDone, setHmacDone] = useState(false)
  const [sigVerified, setSigVerified] = useState(false)
  const [sigInvalid, setSigInvalid] = useState(false)
  const [decisionDone, setDecisionDone] = useState(false)

  const completeOnce = () => {
    if (hmacDone && sigVerified && sigInvalid && decisionDone && !isDone) onComplete()
  }

  return (
    <LabFrame kicker={lab.kicker} title={lab.title} guidance={lab.guidance} completed={isDone}>
      <div className="stack-5">
        <HmacSection
          onDone={() => {
            setHmacDone(true)
            completeOnce()
          }}
        />
        <SignatureSection
          onVerified={() => {
            setSigVerified(true)
            completeOnce()
          }}
          onInvalid={() => {
            setSigInvalid(true)
            completeOnce()
          }}
        />
        <SignatureConcept />
        <MacVsSig />
        <DecisionGame
          onDone={(correct) => {
            onDecision(correct)
            setDecisionDone(true)
            completeOnce()
          }}
        />
        <AttackScenarios />
      </div>
    </LabFrame>
  )
}

function HmacSection({ onDone }: { onDone: () => void }) {
  const { t } = useI18n()
  const [secret, setSecret] = useState('')
  const [message, setMessage] = useState('Transfer €100')
  const [mac, setMac] = useState('')
  const [checked, setChecked] = useState<boolean | null>(null)
  const [busy, setBusy] = useState(false)

  const run = async () => {
    setBusy(true)
    try {
      const secretHex = Array.from(randomBytes(16))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('')
      setSecret(secretHex)
      const m = await hmacSign(secretHex, message)
      setMac(m)
      const ok = await hmacVerify(secretHex, message, m)
      setChecked(ok)
      if (ok) onDone()
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="stack-3 c2-pane">
      <h3 className="text-section">{t('c2.macsig.hmacTitle')}</h3>
      <p className="muted">{t('c2.macsig.hmacLead')}</p>
      <Callout label={t('c2.macsig.sharedKey')}>
        <p className="muted">{t('c2.macsig.sharedKeyBody')}</p>
      </Callout>
      {secret ? <CryptoValue label={t('c2.macsig.secret')} value={secret} /> : null}

      <label className="field">
        <span className="text-label muted">{t('c2.sym.messageLabel')}</span>
        <input className="input" value={message} onChange={(e) => setMessage(e.target.value)} aria-label={t('c2.sym.messageLabel')} />
      </label>

      <div className="row">
        <Button onClick={run} loading={busy}>
          <PenLine size={16} strokeWidth={1.75} aria-hidden />
          {t('c2.macsig.hmacSign')}
        </Button>
      </div>

      {mac ? <CryptoValue label="HMAC-SHA256" value={mac} /> : null}

      {checked !== null ? (
        <div className="stack-2">
          <Status tone="accent" icon="check">{t('c2.macsig.hmacValid')}</Status>
          <div className="c2-check-list">
            <span className="tag tag--protected"><Check size={11} strokeWidth={2} aria-hidden /> {t('c2.macsig.integrityYes')}</span>
            <span className="tag tag--protected"><Check size={11} strokeWidth={2} aria-hidden /> {t('c2.macsig.authYes')}</span>
            <span className="tag">{t('c2.macsig.publicNo')}</span>
          </div>
          <RuleLine>{t('c2.macsig.hmacNote')}</RuleLine>
        </div>
      ) : null}
    </div>
  )
}

function SignatureSection({ onVerified, onInvalid }: { onVerified: () => void; onInvalid: () => void }) {
  const { t } = useI18n()
  const [pair, setPair] = useState<EcdsaKeyPair | null>(null)
  const [message, setMessage] = useState('Transfer €100')
  const [sig, setSig] = useState('')
  const [status, setStatus] = useState<'none' | 'valid' | 'invalid'>('none')
  const [busy, setBusy] = useState(false)
  const [generating, setGenerating] = useState(false)

  const genPair = async () => {
    setGenerating(true)
    try {
      setPair(await ecdsaGenerate())
      setSig('')
      setStatus('none')
    } finally {
      setGenerating(false)
    }
  }

  const sign = async () => {
    if (!pair) return
    setBusy(true)
    try {
      setSig(await ecdsaSign(pair.privateJwk, message))
      setStatus('none')
    } finally {
      setBusy(false)
    }
  }

  const verify = async () => {
    if (!pair || !sig) return
    setBusy(true)
    try {
      const ok = await ecdsaVerify(pair.publicJwk, message, sig)
      setStatus(ok ? 'valid' : 'invalid')
      if (ok) onVerified()
      else onInvalid()
    } finally {
      setBusy(false)
    }
  }

  const verifyModified = async () => {
    if (!pair || !sig) return
    setBusy(true)
    try {
      const ok = await ecdsaVerify(pair.publicJwk, 'Transfer €900', sig)
      setStatus(ok ? 'valid' : 'invalid')
      if (!ok) onInvalid()
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="stack-3 c2-pane">
      <h3 className="text-section">{t('c2.macsig.sigTitle')}</h3>
      <p className="muted">{t('c2.macsig.sigLead')}</p>

      <div className="row">
        <Button variant="secondary" onClick={genPair} loading={generating}>
          <ShieldCheck size={16} strokeWidth={1.75} aria-hidden />
          {t('c2.macsig.makeKeys')}
        </Button>
      </div>

      {pair ? (
        <div className="c2-keypair c2-keypair--narrow">
          <div className="c2-keycard">
            <span className="c2-keycard__label text-label">{t('c2.keys.publicLabel')}</span>
            <code className="c2-keycard__value">JWK · {pair.publicJwk.x?.slice(0, 12)}…</code>
          </div>
          <div className="c2-keycard c2-keycard--secret">
            <span className="c2-keycard__label text-label">{t('c2.keys.privateLabel')}</span>
            <code className="c2-keycard__value">{t('c2.macsig.keepSecret')}</code>
          </div>
        </div>
      ) : null}

      {pair ? (
        <>
          <label className="field">
            <span className="text-label muted">{t('c2.sym.messageLabel')}</span>
            <input className="input" value={message} onChange={(e) => setMessage(e.target.value)} aria-label={t('c2.sym.messageLabel')} />
          </label>
          <div className="row">
            <Button onClick={sign} loading={busy}>
              <PenLine size={16} strokeWidth={1.75} aria-hidden />
              {t('c2.macsig.signBtn')}
            </Button>
            <Button variant="secondary" onClick={verify} disabled={!sig}>
              <BadgeCheck size={16} strokeWidth={1.75} aria-hidden />
              {t('c2.macsig.verifyBtn')}
            </Button>
          </div>

          {sig ? <CryptoValue label="ECDSA · SHA-256" value={sig} /> : null}

          {status === 'valid' ? (
            <div className="c2-result">
              <Status tone="accent" icon="check">{t('c2.macsig.validSig')}</Status>
              <Callout tone="neutral" label={t('c2.macsig.tamperTry')}>
                <p className="muted">{t('c2.macsig.tamperTryBody')}</p>
              </Callout>
              <Button variant="secondary" size="sm" onClick={verifyModified} loading={busy}>
                {t('c2.macsig.modifyMsg')}
              </Button>
            </div>
          ) : null}

          {status === 'invalid' ? (
            <div className="c2-result c2-result--error">
              <Status tone="blocked" icon="alert">{t('c2.macsig.invalidSig')}</Status>
              <Callout tone="neutral" label={t('c2.macsig.invalidWhy')}>
                <p className="muted">{t('c2.macsig.invalidWhyBody')}</p>
              </Callout>
            </div>
          ) : null}
        </>
      ) : null}
    </div>
  )
}

function SignatureConcept() {
  const { t } = useI18n()
  return (
    <div className="stack-3">
      <h3 className="text-section">{t('c2.macsig.conceptTitle')}</h3>
      <div className="c2-check-list">
        <span className="tag tag--protected"><Check size={11} strokeWidth={2} aria-hidden /> {t('c2.macsig.conceptIntegrity')}</span>
        <span className="tag tag--protected"><Check size={11} strokeWidth={2} aria-hidden /> {t('c2.macsig.conceptAuth')}</span>
        <span className="tag tag--accent">{t('c2.macsig.conceptNonrep')}</span>
      </div>
      <Callout tone="neutral" label={t('c2.macsig.nonrepLabel')}>
        <p className="muted">{t('c2.macsig.nonrepBody')}</p>
      </Callout>
    </div>
  )
}

function MacVsSig() {
  const { t } = useI18n()
  return (
    <div className="stack-3">
      <h3 className="text-section">{t('c2.macsig.compareTitle')}</h3>
      <div className="c2-table">
        <div className="c2-table__head">
          <span />
          <span className="text-label">HMAC</span>
          <span className="text-label">{t('c2.macsig.dsigShort')}</span>
        </div>
        {MAC_TABLE.map((row) => (
          <div key={row.key} className="c2-table__row">
            <span className="muted">{t(`c2.macsig.rows.${row.key}`)}</span>
            <span>{t(`c2.macsig.rows.${row.key}Hmac`)}</span>
            <span>{t(`c2.macsig.rows.${row.key}Sig`)}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

function DecisionGame({ onDone }: { onDone: (correct: number) => void }) {
  const { t } = useI18n()
  const { decisions } = useClass2Copy()
  const [idx, setIdx] = useState(0)
  const [picked, setPicked] = useState<number | null>(null)
  const [correct, setCorrect] = useState(0)
  const [finished, setFinished] = useState(false)

  const scene = decisions[idx]

  const pick = (o: number) => {
    if (picked !== null) return
    setPicked(o)
    if (o === scene.correct) setCorrect((c) => c + 1)
  }

  const next = () => {
    if (idx + 1 >= decisions.length) {
      setFinished(true)
      onDone(correct)
    } else {
      setIdx(idx + 1)
      setPicked(null)
    }
  }

  if (finished) {
    return (
      <div className="stack-3">
        <h3 className="text-section">{t('c2.macsig.decisionTitle')}</h3>
        <div className="completion completion--compact">
          <span className="text-section">{t('c2.macsig.decisionDone')}</span>
          <p className="muted">{t('c2.macsig.decisionScore', { correct, total: decisions.length })}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="stack-3">
      <h3 className="text-section">{t('c2.macsig.decisionTitle')}</h3>
      <p className="muted">{t('c2.macsig.decisionLead')}</p>
      <div className="c2-quiz">
        <span className="text-label muted">{t('c2.macsig.scenario', { num: idx + 1, total: decisions.length })}</span>
        <p className="text-section">{scene.scenario}</p>
        <div className="c2-options">
          {scene.options.map((o, i) => (
            <button
              key={i}
              type="button"
              className={`c2-options__btn${picked !== null && i === scene.correct ? ' is-correct' : ''}${picked === i && i !== scene.correct ? ' is-wrong' : ''}`}
              onClick={() => pick(i)}
              disabled={picked !== null}
              aria-pressed={picked === i}
            >
              <span aria-hidden className="c2-options__mark">
                {picked !== null && i === scene.correct ? <Check size={14} strokeWidth={2} /> : null}
                {picked === i && i !== scene.correct ? '✕' : null}
              </span>
              {o}
            </button>
          ))}
        </div>
        {picked !== null ? (
          <Callout tone={picked === scene.correct ? 'neutral' : 'accent'} label={t('c2.macsig.whyTitle')}>
            <p className="muted">{t('c2.macsig.why')}{scene.why[scene.correct]}</p>
          </Callout>
        ) : null}
        {picked !== null ? (
          <div className="row">
            <Button onClick={next}>
              {idx + 1 >= decisions.length ? t('c2.macsig.finish') : t('common.continue')}
              <ArrowRight size={16} strokeWidth={1.75} aria-hidden />
            </Button>
          </div>
        ) : null}
      </div>
    </div>
  )
}

function AttackScenarios() {
  const { t } = useI18n()
  const items = [0, 1, 2, 3, 4]
  return (
    <div className="stack-3">
      <h3 className="text-section">{t('c2.macsig.scenTitle')}</h3>
      <p className="muted">{t('c2.macsig.scenLead')}</p>
      <div className="c2-scenarios">
        {items.map((i) => (
          <div key={i} className="c2-scenarios__item">
            <span className="text-mono accent-text">{t(`c2.macsig.scenarios.${i}.case`)}</span>
            <span className="muted">{t(`c2.macsig.scenarios.${i}.fail`)}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
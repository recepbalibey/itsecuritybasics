import { useMemo, useState } from 'react'
import { Hash, FileUp, CircleOff } from 'lucide-react'
import { LabFrame, Callout, RuleLine } from '../components/LabFrame'
import { CryptoValue } from '../components/CryptoValue'
import { Button } from '../../../design-system/Button'
import { Status } from '../../../design-system/Status'
import { useClass2Copy } from '../copy'
import { useI18n } from '../../../i18n'
import { sha256, sha256Buf } from '../crypto/web'

interface HashLabProps {
  num: number
  isDone: boolean
  onComplete: () => void
}

const HASH_TABLE = [
  { id: 'md5', note: 'md5', tone: 'bad' },
  { id: 'sha1', note: 'sha1', tone: 'bad' },
  { id: 'sha256', note: 'sha256', tone: 'good' },
  { id: 'sha3', note: 'sha3', tone: 'good' },
] as const

export function HashLab({ num, isDone, onComplete }: HashLabProps) {
  const { t } = useI18n()
  const { labs } = useClass2Copy()
  const lab = labs[num - 1]

  const [coreDone, setCoreDone] = useState(false)
  const [avaDone, setAvaDone] = useState(false)
  const [impossibleSeen, setImpossibleSeen] = useState(false)
  const [fileDone, setFileDone] = useState(false)

  const completeOnce = () => {
    if (coreDone && avaDone && impossibleSeen && fileDone && !isDone) onComplete()
  }

  return (
    <LabFrame kicker={lab.kicker} title={lab.title} guidance={lab.guidance} completed={isDone}>
      <div className="stack-5">
        <Callout label={t('c2.hash.question')}>
          <p className="muted">{t('c2.hash.questionBody')}</p>
        </Callout>

        <Callout tone="neutral" label="How to complete: 4 phases">
          <p className="muted">1. Hash two near-identical inputs, 2. Observe the avalanche effect, 3. Click the one-way explanation, 4. Hash a file. Scroll through all four sections below.</p>
        </Callout>

        <HashCore
          onHashed={() => {
            setCoreDone(true)
            completeOnce()
          }}
        />

        <Avalanche
          onObserved={() => {
            setAvaDone(true)
            completeOnce()
          }}
        />

        <NotEncryption
          onImpossible={() => {
            setImpossibleSeen(true)
            completeOnce()
          }}
        />

        <FileHash
          onHashed={() => {
            setFileDone(true)
            completeOnce()
          }}
        />

        <HashSecurity />
      </div>
    </LabFrame>
  )
}

function HashCore({ onHashed }: { onHashed: () => void }) {
  const { t } = useI18n()
  const [input, setInput] = useState('Hello World')
  const [digest, setDigest] = useState('')
  const [busy, setBusy] = useState(false)

  const run = async () => {
    setBusy(true)
    try {
      setDigest(await sha256(input))
      onHashed()
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="stack-3 c2-pane">
      <h3 className="text-section">{t('c2.hash.coreTitle')}</h3>
      <div className="grid-2">
        <label className="field">
          <span className="text-label muted">{t('c2.hash.inputLabel')}</span>
          <input className="input" value={input} onChange={(e) => setInput(e.target.value)} aria-label={t('c2.hash.inputLabel')} />
        </label>
        <div className="field">
          <span className="text-label muted">&nbsp;</span>
          <Button onClick={run} loading={busy}>
            <Hash size={16} strokeWidth={1.75} aria-hidden />
            {t('c2.hash.hashBtn')}
          </Button>
        </div>
      </div>
      {digest ? (
        <div className="stack-2">
          <CryptoValue label={t('c2.hash.digestLabel')} value={digest} />
          <RuleLine>{t('c2.hash.digestNote', { length: 64 })}</RuleLine>
        </div>
      ) : null}
      {digest ? (
        <Callout tone="neutral" label={t('c2.hash.changes')}>
          <p className="muted">{t('c2.hash.changesBody')}</p>
        </Callout>
      ) : null}
    </div>
  )
}

function Avalanche({ onObserved }: { onObserved: () => void }) {
  const { t } = useI18n()
  const [a, setA] = useState('Hello World')
  const [b, setB] = useState('Hello world')
  const [ha, setHa] = useState('')
  const [hb, setHb] = useState('')
  const [busy, setBusy] = useState(false)

  const diff = useMemo(() => {
    if (!ha || !hb) return null
    const max = Math.max(ha.length, hb.length)
    return Array.from({ length: max }, (_, i) => ha[i] !== hb[i])
  }, [ha, hb])

  const run = async () => {
    setBusy(true)
    try {
      const [x, y] = await Promise.all([sha256(a), sha256(b)])
      setHa(x)
      setHb(y)
      onObserved()
    } finally {
      setBusy(false)
    }
  }

  const renderHex = (hex: string) =>
    hex.split('').map((ch, i) => (
      <span key={i} className={diff && diff[i] ? 'c2-diff' : undefined}>
        {ch}
      </span>
    ))

  return (
    <div className="stack-3 c2-pane">
      <h3 className="text-section">{t('c2.hash.avaTitle')}</h3>
      <p className="muted">{t('c2.hash.avaLead')}</p>
      <div className="grid-2">
        <label className="field">
          <span className="text-label muted">{t('c2.hash.inputA')}</span>
          <input className="input" value={a} onChange={(e) => setA(e.target.value)} aria-label={t('c2.hash.inputA')} />
        </label>
        <label className="field">
          <span className="text-label muted">{t('c2.hash.inputB')}</span>
          <input className="input" value={b} onChange={(e) => setB(e.target.value)} aria-label={t('c2.hash.inputB')} />
        </label>
      </div>
      <div className="row">
        <Button onClick={run} loading={busy}>
          {t('c2.hash.hashBoth')}
        </Button>
      </div>
      {ha && hb ? (
        <div className="stack-2">
          <div className="c2-panel">
            <span className="text-label muted">SHA-256(A)</span>
            <code className="c2-diffhex">{renderHex(ha)}</code>
          </div>
          <div className="c2-panel">
            <span className="text-label muted">SHA-256(B)</span>
            <code className="c2-diffhex">{renderHex(hb)}</code>
          </div>
          <Callout tone="neutral" label={t('c2.hash.avaPoint')}>
            <p className="muted">{t('c2.hash.avaPointBody')}</p>
          </Callout>
        </div>
      ) : null}
    </div>
  )
}

function NotEncryption({ onImpossible }: { onImpossible: () => void }) {
  const { t } = useI18n()
  const [input, setInput] = useState('secret')
  const [digest, setDigest] = useState('')
  const [revealed, setRevealed] = useState(false)
  const [c1, setC1] = useState('')
  const [c2, setC2] = useState('')
  const [cmp, setCmp] = useState<boolean | null>(null)

  const run = async () => {
    setDigest(await sha256(input))
  }

  const compare = async () => {
    const [x, y] = await Promise.all([sha256(c1), sha256(c2)])
    setCmp(x === y)
  }

  return (
    <div className="stack-3 c2-pane">
      <h3 className="text-section">{t('c2.hash.notTitle')}</h3>
      <p className="muted">{t('c2.hash.notLead')}</p>
      <div className="grid-2">
        <label className="field">
          <span className="text-label muted">{t('c2.hash.inputLabel')}</span>
          <input className="input" value={input} onChange={(e) => setInput(e.target.value)} aria-label={t('c2.hash.inputLabel')} />
        </label>
        <div className="field">
          <span className="text-label muted">&nbsp;</span>
          <Button onClick={run}>
            <Hash size={16} strokeWidth={1.75} aria-hidden />
            {t('c2.hash.hashBtn')}
          </Button>
        </div>
      </div>
      {digest ? <CryptoValue label={t('c2.hash.digestLabel')} value={digest} /> : null}
      {digest ? (
        <div className="row">
          <Button variant="secondary" onClick={() => { setRevealed(true); onImpossible() }}>
            <CircleOff size={16} strokeWidth={1.75} aria-hidden />
            {t('c2.hash.decryptBtn')}
          </Button>
        </div>
      ) : null}
      {revealed ? (
        <Callout tone="neutral" label={t('c2.hash.impossible')}>
          <p className="muted">{t('c2.hash.impossibleBody')}</p>
        </Callout>
      ) : null}

      <div className="c2-panel">
        <span className="text-label">{t('c2.hash.compareTitle')}</span>
        <div className="grid-2">
          <input className="input input--mono" value={c1} onChange={(e) => setC1(e.target.value)} placeholder={t('c2.hash.compareA')} aria-label={t('c2.hash.compareA')} />
          <input className="input input--mono" value={c2} onChange={(e) => setC2(e.target.value)} placeholder={t('c2.hash.compareB')} aria-label={t('c2.hash.compareB')} />
        </div>
        <div className="row">
          <Button variant="secondary" size="sm" onClick={compare} disabled={!c1 || !c2}>
            {t('c2.hash.compareBtn')}
          </Button>
        </div>
        {cmp !== null ? (
          <Status tone={cmp ? 'accent' : 'neutral'} icon={cmp ? 'check' : 'info'}>
            {cmp ? t('c2.hash.same') : t('c2.hash.different')}
          </Status>
        ) : null}
      </div>
    </div>
  )
}

function FileHash({ onHashed }: { onHashed: () => void }) {
  const { t } = useI18n()
  const [name, setName] = useState('')
  const [size, setSize] = useState(0)
  const [digest, setDigest] = useState('')
  const [busy, setBusy] = useState(false)

  const onFile = async (file: File | undefined) => {
    if (!file) return
    setBusy(true)
    try {
      const buf = await file.arrayBuffer()
      setName(file.name)
      setSize(file.size)
      setDigest(await sha256Buf(buf))
      onHashed()
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="stack-3 c2-pane">
      <h3 className="text-section">{t('c2.hash.fileTitle')}</h3>
      <p className="muted">{t('c2.hash.fileLead')}</p>
      <div className="row">
        <label className="btn btn--secondary c2-file">
          <FileUp size={16} strokeWidth={1.75} aria-hidden />
          {t('c2.hash.chooseFile')}
          <input
            type="file"
            className="c2-file__input"
            onChange={(e) => onFile(e.target.files?.[0])}
            aria-label={t('c2.hash.chooseFile')}
          />
        </label>
        {busy ? <Status tone="muted" icon="info">{t('c2.hash.hashing')}</Status> : null}
      </div>
      {digest ? (
        <div className="stack-2">
          <div className="c2-math">
            <div className="c2-math__row"><span className="text-label muted">{t('c2.hash.fileName')}</span><code className="c2-math__val">{name}</code></div>
            <div className="c2-math__row"><span className="text-label muted">{t('c2.hash.fileSize')}</span><code className="c2-math__val">{size} bytes</code></div>
          </div>
          <CryptoValue label="SHA-256" value={digest} />
          <Callout tone="neutral" label={t('c2.hash.filePoint')}>
            <p className="muted">{t('c2.hash.filePointBody')}</p>
          </Callout>
        </div>
      ) : null}
    </div>
  )
}

function HashSecurity() {
  const { t } = useI18n()
  return (
    <div className="stack-3">
      <h3 className="text-section">{t('c2.hash.secTitle')}</h3>
      <div className="c2-compare">
        {HASH_TABLE.map((h) => (
          <div key={h.id} className="c2-compare__row">
            <span className="c2-compare__name text-mono">{h.note}</span>
            <span className={`tag tag--${h.tone === 'bad' ? 'high' : 'protected'}`}>{t(`c2.hash.sec.${h.id}`)}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
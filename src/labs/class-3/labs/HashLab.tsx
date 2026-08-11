import { useMemo, useState } from 'react'
import { ArrowRight, Hash, GitCompareArrows } from 'lucide-react'
import { LabFrame, Callout, RuleLine } from '../components/LabFrame'
import { CryptoValue } from '../components/CryptoValue'
import { Button } from '../../../design-system/Button'
import { Status } from '../../../design-system/Status'
import { useClass3Copy } from '../copy'
import { useI18n } from '../../../i18n'
import { changedBits, changedBytes, sha256 } from '../logic/hash'

interface HashLabProps {
  num: number
  isDone: boolean
  onComplete: () => void
  onHash: () => void
}

export function HashLab({ num, isDone, onComplete, onHash }: HashLabProps) {
  const { t } = useI18n()
  const { labs } = useClass3Copy()
  const lab = labs[num - 1]

  const [input, setInput] = useState('Pay rise approved €1000')
  const [digest, setDigest] = useState('')

  const [a, setA] = useState('Pay rise approved €1000')
  const [b, setB] = useState('Pay rise approved 1000')
  const [ha, setHa] = useState('')
  const [hb, setHb] = useState('')
  const [busy, setBusy] = useState(false)

  const compared = ha && hb

  const diffInfo = useMemo(() => {
    if (!compared || !(ha !== hb)) return null
    return {
      bytes: changedBytes(ha, hb),
      bits: changedBits(ha, hb),
      total: ha.length / 2,
    }
  }, [compared, ha, hb])

  const hashIt = async () => {
    setBusy(true)
    try {
      setDigest(await sha256(input))
      onHash()
    } finally {
      setBusy(false)
    }
  }

  const compare = async () => {
    setBusy(true)
    try {
      const [x, y] = await Promise.all([sha256(a), sha256(b)])
      setHa(x)
      setHb(y)
    } finally {
      setBusy(false)
    }
  }

  const renderDiff = (hex: string) => {
    if (!compared || !(ha !== hb)) return hex
    return hex.split('').map((ch, i) => (
      <span key={i} className={ha[i] !== hb[i] ? 'c3-diff' : undefined}>
        {ch}
      </span>
    ))
  }

  return (
    <LabFrame kicker={lab.kicker} title={lab.title} guidance={lab.guidance} completed={isDone}>
      <div className="stack-5">
        <Callout label={t('c3.hash.question')}>
          <p className="muted">{t('c3.hash.lead')}</p>
        </Callout>

        <div className="stack-3 c2-pane">
          <label className="field">
            <span className="text-label muted">{t('c3.hash.inputLabel')}</span>
            <input className="input" value={input} onChange={(e) => setInput(e.target.value)} aria-label={t('c3.hash.inputLabel')} />
          </label>
          <div className="row">
            <Button onClick={hashIt} loading={busy}>
              <Hash size={16} strokeWidth={1.75} aria-hidden />
              {t('c3.hash.hashBtn')}
            </Button>
          </div>
          {digest ? (
            <div className="stack-2">
              <CryptoValue label={t('c3.hash.digestLabel')} value={digest} />
              <RuleLine>{t('c3.hash.digestNote', { length: digest.length })}</RuleLine>
            </div>
          ) : null}
        </div>

        <div className="stack-3 c2-pane">
          <h3 className="text-section">{t('c3.hash.pointLabel')}</h3>
          <div className="grid-2">
            <label className="field">
              <span className="text-label muted">{t('c3.hash.before')}</span>
              <input className="input" value={a} onChange={(e) => setA(e.target.value)} aria-label={t('c3.hash.before')} />
            </label>
            <label className="field">
              <span className="text-label muted">{t('c3.hash.after')}</span>
              <input className="input" value={b} onChange={(e) => setB(e.target.value)} aria-label={t('c3.hash.after')} />
            </label>
          </div>
          <div className="row">
            <Button onClick={compare} loading={busy}>
              <GitCompareArrows size={16} strokeWidth={1.75} aria-hidden />
              {t('c3.hash.compareBtn')}
            </Button>
          </div>

          {compared ? (
            <div className="stack-2">
              <div className="c2-panel">
                <span className="text-label muted">SHA-256(A)</span>
                <code className="c2-diffhex">{renderDiff(ha)}</code>
              </div>
              <div className="c2-panel">
                <span className="text-label muted">SHA-256(B)</span>
                <code className="c2-diffhex">{renderDiff(hb)}</code>
              </div>
              <Status tone={ha === hb ? 'neutral' : 'accent'} icon={ha === hb ? 'info' : 'check'}>
                {ha === hb
                  ? t('c3.hash.sameMsg')
                  : t('c3.hash.diffMsg', { bytes: diffInfo?.bytes ?? 0, total: diffInfo?.total ?? 0, bits: diffInfo?.bits ?? 0 })}
              </Status>
              <Callout tone="neutral" label={t('c3.hash.pointLabel')}>
                <p className="muted">{t('c3.hash.pointBody')}</p>
              </Callout>
            </div>
          ) : null}
        </div>

        {compared ? (
          <div className="row">
            <Button onClick={onComplete}>
              {t('common.continue')}
              <ArrowRight size={16} strokeWidth={1.75} aria-hidden />
            </Button>
          </div>
        ) : null}
      </div>
    </LabFrame>
  )
}
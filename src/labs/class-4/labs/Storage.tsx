import { useState } from 'react'
import { ArrowRight, Database, Gauge } from 'lucide-react'
import { LabFrame, Callout, Hint } from '../components/LabFrame'
import { Button } from '../../../design-system/Button'
import { Status } from '../../../design-system/Status'
import { useClass4Copy } from '../copy'
import { useI18n } from '../../../i18n'
import { storedForm, toyCipherDecode, measureSha256Rate, measurePbkdf2Rate, buildRateRows, ILLUSTRATIVE_ROWS, type StorageKind, type StoredAccount } from '../logic/storage'
import { STORAGE_ACCOUNTS, STORAGE_OPTIONS } from '../data'

interface Props {
  num: number
  isDone: boolean
  onComplete: () => void
}

export function Storage({ num, isDone, onComplete }: Props) {
  const { t } = useI18n()
  const { labs } = useClass4Copy()
  const lab = labs[num - 1]

  const [kind, setKind] = useState<StorageKind>('plaintext')
  const [stored, setStored] = useState<StoredAccount[]>([])
  const [busy, setBusy] = useState(false)

  const [measured, setMeasured] = useState<ReturnType<typeof buildRateRows> | null>(null)
  const [measuring, setMeasuring] = useState(false)
  const [hint, setHint] = useState(0)

  const showStorage = async () => {
    setBusy(true)
    try {
      const rows = await Promise.all(STORAGE_ACCOUNTS.map((a) => storedForm(kind, a)))
      setStored(rows)
    } finally { setBusy(false) }
  }

  const doMeasure = async () => {
    setMeasuring(true)
    try {
      const shaRate = await measureSha256Rate()
      const pbkfRate = await measurePbkdf2Rate()
      setMeasured(buildRateRows(shaRate, pbkfRate))
    } finally { setMeasuring(false) }
  }

  const showCont = stored.length > 0 && !isDone

  const kindNote = (k: StorageKind) => {
    switch (k) {
      case 'plaintext': return t('c4.storage.notePlain')
      case 'encrypted': return t('c4.storage.noteReversible')
      case 'hashed': return t('c4.storage.noteOneWay')
      case 'password-hash': return t('c4.storage.noteExpensive')
    }
  }

  return (
    <LabFrame kicker={lab.kicker} title={lab.title} guidance={lab.guidance} completed={isDone}>
      <div className="stack-5">
        <Callout label={t('c4.storage.question')}>
          <p className="muted">{t('c4.storage.lead')}</p>
        </Callout>

        <div className="stack-2">
          <span className="text-label">{t('c4.storage.designLabel')}</span>
          <div className="c4-pool">
            {STORAGE_OPTIONS.map((o) => (
              <button key={o.id} type="button" className={`c4-pool__item${kind === o.id ? ' is-taken' : ''}`} onClick={() => { setKind(o.id); setStored([]) }} aria-pressed={kind === o.id}>
                {t(`c4.storage.design.${o.id}.title`)}
              </button>
            ))}
          </div>
          <p className="muted">{t(`c4.storage.design.${kind}.nuance`)}</p>
          <div className="row">
            <Button size="sm" loading={busy} onClick={showStorage}>
              <Database size={14} strokeWidth={1.75} aria-hidden />
              {t('c4.storage.viewLabel')}
            </Button>
          </div>
          {stored.length > 0 ? (
            <div className="stack-2">
              {stored.map((s) => (
                <div key={s.user} className="c2-panel">
                  <span className="text-label">{s.user}</span>
                  <code className="text-mono">{s.stored}</code>
                  {kind === 'encrypted' ? (
                    <span className="text-label muted">{t('c4.storage.storedLabel')}: {toyCipherDecode(s.stored, 'K')}</span>
                  ) : null}
                </div>
              ))}
              <Status tone="neutral" icon="info">{kindNote(kind)}</Status>
            </div>
          ) : null}
        </div>

        <div className="c4-divider" />

        <Callout label={t('c4.storage.speedTitle')}>
          <p className="muted">{t('c4.storage.speedLead')}</p>
        </Callout>

        <div className="row">
          <Button loading={measuring} onClick={doMeasure}>
            <Gauge size={16} strokeWidth={1.75} aria-hidden />
            {t('c4.storage.measureBtn')}
          </Button>
          <button type="button" className="iconbtn" onClick={() => setHint((h) => Math.min(h + 1, 2))} disabled={hint >= 2} title="hint">?</button>
        </div>

        {measured ? (
          <div className="stack-2">
            <table className="c3-crl__table">
              <thead>
                <tr>
                  <th className="text-label muted">{t('c4.storage.algoLabel')}</th>
                  <th className="text-label muted" style={{ textAlign: 'right' }}>{t('c4.storage.opsLabel')}</th>
                  <th className="text-label muted">{t('c4.storage.slowdownLabel')}</th>
                  <th className="text-label muted" />
                </tr>
              </thead>
              <tbody>
                {measured.map((r) => (
                  <tr key={r.algo}>
                    <td>{r.algo}</td>
                    <td style={{ textAlign: 'right', fontFamily: 'var(--font-mono)', fontSize: 13 }}>
                      {r.opsPerSec.toLocaleString('en-US')}
                    </td>
                    <td style={{ textAlign: 'right', fontFamily: 'var(--font-mono)', fontSize: 13 }}>1×</td>
                    <td className="text-label muted">{t(`c4.storage.${r.measured ? 'measuredNote' : 'illustrativeNote'}`)}</td>
                  </tr>
                ))}
                {ILLUSTRATIVE_ROWS.slice(2).map((r) => (
                  <tr key={r.algo}>
                    <td>{r.algo}</td>
                    <td style={{ textAlign: 'right', fontFamily: 'var(--font-mono)', fontSize: 13, color: 'var(--color-text-muted)' }}>≈ {measured ? Math.max(1, Math.round(measured[0].opsPerSec / r.relativeSlowdown)).toLocaleString('en-US') : ', '}</td>
                    <td style={{ textAlign: 'right', fontFamily: 'var(--font-mono)', fontSize: 13, color: 'var(--color-text-muted)' }}>{r.relativeSlowdown}×</td>
                    <td className="text-label muted">{t('c4.storage.illustrativeNote')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <Hint visible={hint >= 1} label="Hint">
              <p className="muted">{t('c4.storage.fastLine')}</p>
            </Hint>
            <Hint visible={hint >= 2} label="">
              <p className="muted">{t('c4.storage.slowLine')}</p>
            </Hint>
          </div>
        ) : null}

        {showCont ? (
          <div className="row">
            <Button onClick={onComplete}>
              {t('c4.common.continue')}
              <ArrowRight size={16} strokeWidth={1.75} aria-hidden />
            </Button>
          </div>
        ) : null}
      </div>
    </LabFrame>
  )
}
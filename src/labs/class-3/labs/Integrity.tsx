import { useEffect, useState } from 'react'
import { ArrowRight, FileCheck2, FileDigit } from 'lucide-react'
import { LabFrame, Callout, RuleLine } from '../components/LabFrame'
import { CryptoValue } from '../components/CryptoValue'
import { Button } from '../../../design-system/Button'
import { Status } from '../../../design-system/Status'
import { useClass3Copy } from '../copy'
import { useI18n } from '../../../i18n'
import { sha256 } from '../logic/hash'

interface IntegrityProps {
  num: number
  isDone: boolean
  onComplete: () => void
  onHash: () => void
}

const ORIGINAL =
  'CONTRACT #447 , NovaTech GmbH agrees to pay Ayla Demir €2,450.00 per month for security review work. Signed: M. Brandt, HR.' +
  'Reference: 447-X12. Authored 2026-02-10.'

const MODIFIED =
  'CONTRACT #447 , NovaTech GmbH agrees to pay Ayla Demir €24,500.00 per month for security review work. Signed: M. Brandt, HR.' +
  'Reference: 447-X12. Authored 2026-02-10.\u00A0\u00A0\u00A0'

export function Integrity({ num, isDone, onComplete, onHash }: IntegrityProps) {
  const { t } = useI18n()
  const { labs } = useClass3Copy()
  const lab = labs[num - 1]

  const [stored, setStored] = useState('')
  const [hashA, setHashA] = useState('')
  const [hashB, setHashB] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    sha256(ORIGINAL).then(setStored)
  }, [])

  const hashFile = async (which: 'A' | 'B') => {
    setBusy(true)
    try {
      const h = await sha256(which === 'A' ? ORIGINAL : MODIFIED)
      if (which === 'A') setHashA(h)
      else setHashB(h)
      onHash()
    } finally {
      setBusy(false)
    }
  }

  const verdictA = hashA ? hashA === stored : null
  const verdictB = hashB ? hashB === stored : null
  const decided = verdictA !== null || verdictB !== null

  return (
    <LabFrame kicker={lab.kicker} title={lab.title} guidance={lab.guidance} completed={isDone}>
      <div className="stack-5">
        <Callout label={t('c3.integrity.question')}>
          <p className="muted">{t('c3.integrity.lead')}</p>
        </Callout>

        <CryptoValue label={t('c3.integrity.storedHashLabel')} value={stored} />

        <p className="muted">{t('c3.integrity.vignette')}</p>

        <div className="grid-2">
          <CopyCard
            label={t('c3.integrity.candidateA')}
            hash={hashA}
            verdict={verdictA}
            onHash={() => hashFile('A')}
            busy={busy}
          />
          <CopyCard
            label={t('c3.integrity.candidateB')}
            hash={hashB}
            verdict={verdictB}
            onHash={() => hashFile('B')}
            busy={busy}
          />
        </div>

        {decided ? (
          <div className="stack-3">
            <Status tone={verdictA === true || verdictB === true ? 'accent' : 'blocked'} icon={verdictA === true || verdictB === true ? 'check' : 'alert'}>
              {verdictA === true || verdictB === true ? t('c3.integrity.right') : t('c3.integrity.wrong')}
            </Status>
            <RuleLine>{t('c3.integrity.hashNote')}</RuleLine>
            <Callout tone="neutral" label={t('c3.integrity.pointLabel')}>
              <p className="muted">{t('c3.integrity.pointBody')}</p>
            </Callout>
            <div className="row">
              <Button onClick={onComplete}>
                {t('common.continue')}
                <ArrowRight size={16} strokeWidth={1.75} aria-hidden />
              </Button>
            </div>
          </div>
        ) : null}
      </div>
    </LabFrame>
  )
}

function CopyCard({
  label,
  hash,
  verdict,
  onHash,
  busy,
}: {
  label: string
  hash: string
  verdict: boolean | null
  onHash: () => void
  busy: boolean
}) {
  const { t } = useI18n()
  return (
    <div className={`c3-filecard${verdict === true ? ' is-good' : verdict === false ? ' is-bad' : ''}`}>
      <div className="c3-filecard__head">
        <FileDigit size={16} strokeWidth={1.5} aria-hidden />
        <span className="text-label">{label}</span>
      </div>
      <p className="muted text-mono c3-filecard__name">{t('c3.integrity.fileLabel')}</p>
      {hash ? (
        <code className="crypto-value__text">{hash}</code>
      ) : (
        <span className="muted">{t('c3.integrity.candHashHint')}</span>
      )}
      <div className="row">
        <Button variant="secondary" size="sm" onClick={onHash} loading={busy}>
          <FileCheck2 size={14} strokeWidth={1.75} aria-hidden />
          {t('c3.integrity.pick')}
        </Button>
      </div>
    </div>
  )
}
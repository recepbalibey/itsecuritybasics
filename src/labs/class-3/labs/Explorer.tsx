import { useCallback, useEffect, useState } from 'react'
import { ArrowRight, CircleCheck, CircleX, PenLine, RotateCcw, ShieldCheck } from 'lucide-react'
import { LabFrame, Callout, RuleLine, SimBadge } from '../components/LabFrame'
import { CryptoValue } from '../components/CryptoValue'
import { Button } from '../../../design-system/Button'
import { Status } from '../../../design-system/Status'
import { useClass3Copy } from '../copy'
import { useI18n } from '../../../i18n'
import { EXPLORER_CERT } from '../data'
import { certFingerprint, certSignature, verifyCertSignature, type SimCert } from '../logic/x509'

interface ExplorerProps {
  num: number
  isDone: boolean
  onComplete: () => void
  onHash: () => void
}

export function Explorer({ num, isDone, onComplete, onHash }: ExplorerProps) {
  const { t } = useI18n()
  const { labs } = useClass3Copy()
  const lab = labs[num - 1]

  const [tampered, setTampered] = useState<Set<string>>(new Set())
  const [originalFp, setOriginalFp] = useState('')
  const [currentFp, setCurrentFp] = useState('')
  const [originalTag, setOriginalTag] = useState('')
  const [verdict, setVerdict] = useState<null | boolean>(null)
  const [busy, setBusy] = useState(false)

  const current: SimCert = {
    ...EXPLORER_CERT,
    serial: tampered.has('serial') ? 'BAD99' : EXPLORER_CERT.serial,
    subjectCN: tampered.has('subject') ? 'attacker.example' : EXPLORER_CERT.subjectCN,
    san: tampered.has('san') ? ['example.com'] : EXPLORER_CERT.san,
    notAfter: tampered.has('date') ? '2030-01-01T00:00:00.000Z' : EXPLORER_CERT.notAfter,
  }

  const recompute = useCallback(async () => {
    setBusy(true)
    try {
      const [fp, sig] = await Promise.all([certFingerprint(current), certSignature(current)])
      setCurrentFp(fp)
      setOriginalTag(sig)
      setVerdict(null)
      setBusy(false)
      return fp
    } catch {
      setBusy(false)
      return ''
    }
  }, [tampered]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    certFingerprint(EXPLORER_CERT).then(setOriginalFp)
  }, [])

  useEffect(() => {
    recompute()
  }, [recompute])

  const toggle = (field: string) => {
    setTampered((prev) => {
      const next = new Set(prev)
      if (next.has(field)) next.delete(field)
      else next.add(field)
      return next
    })
  }

  const restore = () => {
    setTampered(new Set())
    setVerdict(null)
  }

  const verify = async () => {
    setBusy(true)
    try {
      const ok = await verifyCertSignature(current, originalTag)
      setVerdict(ok)
      onHash()
    } finally {
      setBusy(false)
    }
  }

  const changed = currentFp !== '' && currentFp !== originalFp
  const tamperOpen = tampered.size > 0

  return (
    <LabFrame kicker={lab.kicker} title={lab.title} guidance={lab.guidance} completed={isDone}>
      <div className="stack-5">
        <Callout label={t('c3.explorer.question')}>
          <p className="muted">{t('c3.explorer.lead')}</p>
          <div className="row">
            <SimBadge />
          </div>
        </Callout>

        <div className="c3-cert">
          <div className="c3-cert__head">
            <span className="text-label">{t('c3.explorer.fieldsLabel')}</span>
            <span className="text-label muted">{t('c3.explorer.fieldsNote')}</span>
          </div>
          <dl className="c3-cert__grid">
            <Field name="version" value={current.version} />
            <Field name="serial" value={current.serial} edited={tampered.has('serial')} onEdit={() => toggle('serial')} />
            <Field name="subject CN" value={current.subjectCN} edited={tampered.has('subject')} onEdit={() => toggle('subject')} />
            <Field name="issuer CN" value={current.issuerCN} />
            <Field name="SAN" value={current.san.join(', ')} edited={tampered.has('san')} onEdit={() => toggle('san')} />
            <Field name="notAfter" value={current.notAfter} edited={tampered.has('date')} onEdit={() => toggle('date')} />
            <Field name="pubKey" value={current.pubKey} />
            <Field name="sigAlg" value={current.sigAlg} />
          </dl>
        </div>

        <div className="c3-tamper">
          <span className="text-label">{t('c3.explorer.tamperLabel')}</span>
          <p className="muted">{t('c3.explorer.tamperHint')}</p>
          <div className="row grow-1">
            <Button variant="secondary" size="sm" onClick={() => toggle('serial')} success={tampered.has('serial')}>
              <PenLine size={14} strokeWidth={1.75} aria-hidden />
              {t('c3.explorer.changeSerial')}
            </Button>
            <Button variant="secondary" size="sm" onClick={() => toggle('subject')} success={tampered.has('subject')}>
              <PenLine size={14} strokeWidth={1.75} aria-hidden />
              {t('c3.explorer.changeSubject')}
            </Button>
            <Button variant="secondary" size="sm" onClick={() => toggle('san')} success={tampered.has('san')}>
              <PenLine size={14} strokeWidth={1.75} aria-hidden />
              {t('c3.explorer.changeSan')}
            </Button>
            <Button variant="secondary" size="sm" onClick={() => toggle('date')} success={tampered.has('date')}>
              <PenLine size={14} strokeWidth={1.75} aria-hidden />
              {t('c3.explorer.changeDate')}
            </Button>
          </div>
          {tamperOpen ? (
            <Button variant="ghost" size="sm" onClick={restore}>
              <RotateCcw size={14} strokeWidth={1.75} aria-hidden />
              {t('c3.explorer.resetTamper')}
            </Button>
          ) : null}
        </div>

        {currentFp ? (
          <div className="stack-3">
            <CryptoValue label={t('c3.explorer.fingerprintLabel')} value={currentFp} />
            <RuleLine>{t('c3.explorer.fingerprintNote')}</RuleLine>
          </div>
        ) : null}

        <div className="c3-panel">
          <span className="text-label">{t('c3.explorer.signatureLabel')}</span>
          <p className="muted">{t('c3.explorer.signatureNote')}</p>
          <div className="row">
            <Button onClick={verify} loading={busy}>
              <ShieldCheck size={16} strokeWidth={1.75} aria-hidden />
              {t('c3.explorer.verifyBtn')}
            </Button>
          </div>
        </div>

        {verdict !== null ? (
          <div className="stack-2">
            {verdict ? (
              <>
                <Status tone="accent" icon="check">
                  {t('c3.explorer.sigOk')}
                </Status>
                <p className="muted">{t('c3.explorer.sigOkBody')}</p>
              </>
            ) : (
              <>
                <Status tone="blocked" icon="alert">
                  {t('c3.explorer.sigBad')}
                </Status>
                <p className="muted">{t('c3.explorer.sigBadBody')}</p>
              </>
            )}
            <div className="c3-fp-cmp">
              <div className="c3-fp-cmp__row">
                <span className="text-label muted">{t('c3.explorer.originalLabel')}</span>
                <code className="crypto-value__text">{originalFp}</code>
              </div>
              <div className="c3-fp-cmp__row">
                <span className="text-label muted">{t('c3.explorer.currentLabel')}</span>
                <code className="crypto-value__text">{currentFp}</code>
              </div>
              <RuleLine>
                {changed ? (
                  <Status tone="neutral" icon="info">
                    {t('c3.explorer.changedYes')}
                  </Status>
                ) : (
                  <Status tone="accent" icon="check">
                    {t('c3.explorer.changedNo')}
                  </Status>
                )}
              </RuleLine>
            </div>
          </div>
        ) : null}

        {!verdict && tamperOpen && !busy ? (
          <RuleLine>{t('c3.explorer.verifyBtn')} → {t('c3.explorer.fingerprintNote')}</RuleLine>
        ) : null}

        {verdict !== null ? (
          <>
            <Callout tone="neutral" label={t('c3.explorer.pointLabel')}>
              <p className="muted">{t('c3.explorer.pointBody')}</p>
            </Callout>
            <div className="row">
              <Button onClick={onComplete}>
                {t('common.continue')}
                <ArrowRight size={16} strokeWidth={1.75} aria-hidden />
              </Button>
            </div>
          </>
        ) : null}
      </div>
    </LabFrame>
  )
}

interface FieldProps {
  name: string
  value: string
  edited?: boolean
  onEdit?: () => void
}

function Field({ name, value, edited, onEdit }: FieldProps) {
  return (
    <div className={`c3-cert__field${edited ? ' is-edited' : ''}`}>
      <dt className="text-label muted">{name}</dt>
      <dd className="c3-cert__val">{value}</dd>
      {onEdit ? (
        <button type="button" className="iconbtn iconbtn--mini" onClick={onEdit} aria-label={`edit ${name}`} title={`edit ${name}`}>
          {edited ? <CircleCheck size={13} strokeWidth={1.75} aria-hidden /> : <CircleX size={13} strokeWidth={1.75} aria-hidden />}
        </button>
      ) : null}
    </div>
  )
}
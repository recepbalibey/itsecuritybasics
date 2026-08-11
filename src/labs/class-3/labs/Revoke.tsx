import { useState } from 'react'
import { ArrowRight, FileX, Table2 } from 'lucide-react'
import { LabFrame, Callout, RuleLine } from '../components/LabFrame'
import { Button } from '../../../design-system/Button'
import { Status, Tag } from '../../../design-system/Status'
import { useClass3Copy } from '../copy'
import { useI18n } from '../../../i18n'
import { CRL_ENTRIES, EXPLORER_CERT } from '../data'
import { SimBadge } from '../components/LabFrame'

interface RevokeProps {
  num: number
  isDone: boolean
  onComplete: () => void
}

const ORDER = [
  { serial: 'C11566' },
  { serial: 'D00112' },
  { serial: 'B77122' },
]

function entryFor(serial: string) {
  return CRL_ENTRIES.find((e) => e.serial === serial)
}

export function Revoke({ num, isDone, onComplete }: RevokeProps) {
  const { t } = useI18n()
  const { labs } = useClass3Copy()
  const lab = labs[num - 1]

  const [idx, setIdx] = useState(0)
  const [decision, setDecision] = useState<null | 'ok' | 'revoke'>(null)
  const [submitted, setSubmitted] = useState(false)

  const serial = ORDER[idx].serial
  const entry = entryFor(serial)
  const cert = { ...EXPLORER_CERT, serial, id: `rev-${idx}`, subjectCN: ['store.example', 'api.example', 'mail.example'][idx] }
  const total = ORDER.length

  const expected: 'ok' | 'revoke' = entry?.status === 'active' ? 'ok' : 'revoke'
  const right = decision === expected

  const submit = () => {
    if (decision === null) return
    setSubmitted(true)
  }

  const next = () => {
    if (idx + 1 >= total) {
      onComplete()
      return
    }
    setIdx(idx + 1)
    setDecision(null)
    setSubmitted(false)
  }

  const statusTone = (status: string) => (status === 'active' ? 'protected' : status === 'suspended' ? 'medium' : 'high')

  return (
    <LabFrame kicker={lab.kicker} title={lab.title} guidance={lab.guidance} completed={isDone}>
      <div className="stack-5">
        <Callout label={t('c3.revoke.question')}>
          <p className="muted">{t('c3.revoke.lead')}</p>
        </Callout>

        <div className="c3-panel">
          <span className="text-label">{t('c3.revoke.certLabel')}</span>
          <div className="c3-cert">
            <dl className="c3-cert__grid">
              <div className="c3-cert__field">
                <dt className="text-label muted">subject</dt>
                <dd className="c3-cert__val">{cert.subjectCN}</dd>
              </div>
              <div className="c3-cert__field">
                <dt className="text-label muted">serial</dt>
                <dd className="c3-cert__val">{serial}</dd>
              </div>
              <div className="c3-cert__field">
                <dt className="text-label muted">sigAlg</dt>
                <dd className="c3-cert__val">{cert.sigAlg}</dd>
              </div>
              <div className="c3-cert__field">
                <dt className="text-label muted">valid</dt>
                <dd className="c3-cert__val">{cert.notBefore.slice(0, 10)} → {cert.notAfter.slice(0, 10)}</dd>
              </div>
            </dl>
          </div>
        </div>

        <div className="c3-panel">
          <span className="text-label">{t('c3.revoke.crlLabel')}</span>
          <p className="muted">{t('c3.revoke.crlNote')}</p>
          <div className="c3-crl">
            <table className="c3-crl__table">
              <thead>
                <tr>
                  <th className="text-label muted">{t('c3.revoke.serialLabel')}</th>
                  <th className="text-label muted">{t('c3.revoke.statusRow')}</th>
                  <th className="text-label muted">{t('c3.revoke.reasonRow')}</th>
                </tr>
              </thead>
              <tbody>
                {CRL_ENTRIES.map((e) => (
                  <tr key={e.serial} className={e.serial === serial ? 'is-highlight' : ''}>
                    <td className="text-mono">{e.serial}</td>
                    <td>
                      <Tag tone={statusTone(e.status)}>{e.status}</Tag>
                    </td>
                    <td className="muted">{e.reason || ', '}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="row">
            <SimBadge />
          </div>
        </div>

        {!submitted ? (
          <div className="stack-3">
            <span className="text-label">{t('c3.revoke.decisionLabel')}</span>
            <div className="row">
              <Button onClick={() => setDecision('ok')} success={decision === 'ok'} aria-pressed={decision === 'ok'}>
                {t('c3.revoke.okBtn')}
              </Button>
              <Button variant="secondary" onClick={() => setDecision('revoke')} success={decision === 'revoke'} aria-pressed={decision === 'revoke'}>
                <FileX size={16} strokeWidth={1.75} aria-hidden />
                {t('c3.revoke.revokedBtn')}
              </Button>
            </div>
            <div className="row">
              <Button onClick={submit} disabled={decision === null}>
                <Table2 size={16} strokeWidth={1.75} aria-hidden />
                {t('c3.validate.verdictLabel')}
              </Button>
            </div>
          </div>
        ) : (
          <div className="stack-3">
            <Status tone={right ? 'accent' : 'blocked'} icon={right ? 'check' : 'alert'}>
              {entry?.status === 'active' ? t('c3.revoke.okMsg') : entry?.status === 'suspended' ? t('c3.revoke.suspendedMsg') : t('c3.revoke.revokedMsg')}
            </Status>
            {entry?.reason ? <RuleLine>{t('c3.revoke.reasonRow')}: {entry.reason}</RuleLine> : null}
            <Callout tone="neutral" label={t('c3.revoke.pointLabel')}>
              <p className="muted">{t('c3.revoke.pointBody')}</p>
            </Callout>
            <div className="row">
              <Button onClick={next}>
                {idx + 1 >= total ? t('common.continue') : t('c3.investigate.nextBtn')}
                <ArrowRight size={16} strokeWidth={1.75} aria-hidden />
              </Button>
            </div>
          </div>
        )}
      </div>
    </LabFrame>
  )
}
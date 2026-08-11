import { useState } from 'react'
import { ArrowRight, ClipboardList, ShieldCheck, ShieldX } from 'lucide-react'
import { LabFrame, Callout, RuleLine } from '../components/LabFrame'
import { Button } from '../../../design-system/Button'
import { Status } from '../../../design-system/Status'
import { useClass3Copy } from '../copy'
import { useI18n } from '../../../i18n'
import { INVESTIGATION_CASES, REASONS } from '../data'
import { validateCertificate, type CheckId } from '../logic/chain'
import type { FailureReason } from '../data'
import type { Lab3State } from '../types'

interface InvestigateProps {
  num: number
  isDone: boolean
  state: Lab3State
  onComplete: () => void
  onFinal: (correct: number, total: number) => void
  onExit: () => void
}

const CHECK_ORDER: CheckId[] = [
  'signature',
  'validity',
  'hostname',
  'chain',
  'trust',
  'constraints',
  'keyUsage',
  'revocation',
]

export function Investigate({ num, isDone, state, onComplete, onFinal, onExit }: InvestigateProps) {
  const { t } = useI18n()
  const { labs } = useClass3Copy()
  const lab = labs[num - 1]

  const [idx, setIdx] = useState(0)
  const [verdict, setVerdict] = useState<null | 'trusted' | 'reject'>(null)
  const [reason, setReason] = useState<null | FailureReason>(null)
  const [submitted, setSubmitted] = useState(false)
  const [correct, setCorrect] = useState(0)
  const [report, setReport] = useState(false)

  const caseTotal = INVESTIGATION_CASES.length
  const c = INVESTIGATION_CASES[idx]

  const verdictRight = verdict === c.verdict
  const reasonRight = reason === c.reason
  const right = verdictRight && (verdict === 'trusted' || reasonRight)
  const checks = validateCertificate(c.cert, c.ctx)
  const fails = CHECK_ORDER.filter((id) => !checks.find((x) => x.id === id)?.ok)

  const submit = () => {
    if (verdict === null) return
    if (verdict === 'reject' && reason === null) return
    setSubmitted(true)
    const r = verdict === c.verdict && (verdict === 'trusted' || reason === c.reason)
    if (r) setCorrect((n) => n + 1)
    onFinal(correct + (r ? 1 : 0), idx + 1)
  }

  const next = () => {
    if (idx + 1 >= caseTotal) {
      setReport(true)
      onComplete()
      return
    }
    setIdx(idx + 1)
    setVerdict(null)
    setReason(null)
    setSubmitted(false)
  }

  if (report) {
    return (
      <LabFrame kicker={lab.kicker} title={lab.title} guidance={lab.guidance} completed={isDone}>
        <Report state={{ ...state, finalCorrect: correct, finalTotal: caseTotal }} onExit={onExit} />
      </LabFrame>
    )
  }

  return (
    <LabFrame kicker={lab.kicker} title={lab.title} guidance={lab.guidance} completed={isDone}>
      <div className="stack-5">
        <Callout label={t('c3.investigate.question')}>
          <p className="muted">{t('c3.investigate.lead')}</p>
        </Callout>

        <div className="c3-panel">
          <span className="text-label">
            {t('c3.investigate.caseLabel', { n: String(idx + 1).padStart(2, '0'), total: caseTotal })}
          </span>
          <div className="c3-cert">
            <dl className="c3-cert__grid">
              <CertField name="subject" value={c.cert.subjectCN} />
              <CertField name="issuer" value={c.cert.issuerCN} />
              <CertField name="serial" value={c.cert.serial} />
              <CertField name="valid" value={`${c.cert.notBefore.slice(0, 10)} → ${c.cert.notAfter.slice(0, 10)}`} />
              <CertField name="SAN" value={c.cert.san.join(', ')} />
              <CertField name="ca" value={c.cert.basicConstraints} />
              <CertField name="usage" value={c.cert.eku.join(', ') || ', '} />
            </dl>
          </div>
        </div>

        {!submitted ? (
          <div className="stack-3">
            <span className="text-label">{t('c3.investigate.verdictLabel')}</span>
            <div className="row">
              <Button onClick={() => setVerdict('trusted')} success={verdict === 'trusted'} aria-pressed={verdict === 'trusted'}>
                <ShieldCheck size={16} strokeWidth={1.75} aria-hidden />
                {t('c3.investigate.trustBtn')}
              </Button>
              <Button variant="secondary" onClick={() => setVerdict('reject')} success={verdict === 'reject'} aria-pressed={verdict === 'reject'}>
                <ShieldX size={16} strokeWidth={1.75} aria-hidden />
                {t('c3.investigate.rejectBtn')}
              </Button>
            </div>

            {verdict === 'reject' ? (
              <div className="stack-2">
                <span className="text-label">{t('c3.investigate.reasonLabel')}</span>
                <div className="c3-pool c3-pool--options">
                  {REASONS.map((r) => (
                    <button
                      key={r}
                      type="button"
                      className="c3-pool__item"
                      aria-pressed={reason === r}
                      onClick={() => setReason(r)}
                    >
                      {t(`c3.investigate.reason.${r}`)}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            <div className="row">
              <Button onClick={submit} disabled={verdict === null || (verdict === 'reject' && reason === null)}>
                <ClipboardList size={16} strokeWidth={1.75} aria-hidden />
                {t('c3.investigate.checkBtn')}
              </Button>
            </div>
          </div>
        ) : (
          <div className="stack-3">
            <Status tone={right ? 'accent' : 'blocked'} icon={right ? 'check' : 'alert'}>
              {right
                ? t('c3.investigate.correct', { detail: t(`c3.investigate.reason.${c.reason}`) })
                : t('c3.investigate.wrong', { detail: t(`c3.investigate.reason.${c.reason}`) })}
            </Status>

            <div className="c3-panel">
              <span className="text-label muted">{t('c3.investigate.detailLabel')}</span>
              <ul className="c2-list">
                {fails.length === 0 ? (
                  <li className="c2-list__item">{t('c3.validate.checksNote')} · {t('c3.validate.correct')}</li>
                ) : (
                  fails.map((id) => {
                    const ck = checks.find((x) => x.id === id)
                    return (
                      <li key={id} className="c2-list__item">
                        <code className="text-mono">✕ {id}</code> , {ck?.detail}
                      </li>
                    )
                  })
                )}
              </ul>
            </div>

            {c.additional.length > 0 ? (
              <ul className="c2-list">
                {c.additional.map((a, i) => (
                  <li key={i} className="c2-list__item muted">
                    {a}
                  </li>
                ))}
              </ul>
            ) : null}

            <div className="row">
              <Button onClick={next}>
                {idx + 1 >= caseTotal ? t('c3.investigate.doneNote') : t('c3.investigate.nextBtn')}
                <ArrowRight size={16} strokeWidth={1.75} aria-hidden />
              </Button>
            </div>
          </div>
        )}
      </div>
    </LabFrame>
  )
}

function CertField({ name, value }: { name: string; value: string }) {
  return (
    <div className="c3-cert__field">
      <dt className="text-label muted">{name}</dt>
      <dd className="c3-cert__val">{value}</dd>
    </div>
  )
}

function Report({ state, onExit }: { state: Lab3State; onExit: () => void }) {
  const { t } = useI18n()
  const rows: { label: string; sub: string; value: number; of?: number }[] = [
    { label: t('c3.report.rows.verdicts'), sub: t('c3.report.rows.verdictsSub', { total: state.verdictsTotal }), value: state.verdictsCorrect, of: state.verdictsTotal },
    { label: t('c3.report.rows.checks'), sub: t('c3.report.rows.checksSub', { passed: state.checksPassed, total: state.checksTotal }), value: state.checksPassed, of: state.checksTotal },
    { label: t('c3.report.rows.chains'), sub: t('c3.report.rows.chainsSub', { built: state.chainsBuilt, attempted: state.chainsAttempted }), value: state.chainsBuilt, of: state.chainsAttempted },
    { label: t('c3.report.rows.hashes'), sub: t('c3.report.rows.hashesSub'), value: state.hashesDone },
    { label: t('c3.report.rows.final'), sub: t('c3.report.rows.finalSub', { total: state.finalTotal }), value: state.finalCorrect, of: state.finalTotal },
  ]

  return (
    <div className="stack-5">
      <div className="c2-heroq">
        <ClipboardList size={20} strokeWidth={1.5} aria-hidden />
        <h3 className="text-section">{t('c3.report.title')}</h3>
      </div>
      <p className="muted">{t('c3.report.lead')}</p>

      <div className="c3-report" role="list">
        {rows.map((r) => (
          <div key={r.label} className="c3-report__row" role="listitem">
            <div>
              <span className="text-section c3-report__value">
                {r.value}
                {r.of !== undefined && r.of > 0 ? <span className="muted"> / {r.of}</span> : null}
              </span>
              <span className="text-label">{r.label}</span>
              <span className="muted">{r.sub}</span>
            </div>
          </div>
        ))}
      </div>

      <Callout label={t('c3.report.mapTitle')}>
        <p className="muted">{t('c3.report.mapLead')}</p>
        <ol className="c2-chain">
          {[0, 1, 2, 3, 4].map((i) => (
            <li key={i} className="c2-chain__item">
              <span aria-hidden className="c2-chain__dot" />
              <span className="muted">{t(`c3.report.mapItems.${i}`)}</span>
            </li>
          ))}
        </ol>
        <RuleLine>{t('c3.report.finishSub')}</RuleLine>
      </Callout>

      <div className="row">
        <Button onClick={onExit}>
          {t('c3.report.finishLabel')}
          <ArrowRight size={16} strokeWidth={1.75} aria-hidden />
        </Button>
      </div>
    </div>
  )
}
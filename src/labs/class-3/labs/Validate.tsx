import { useState } from 'react'
import { ArrowRight, Scale, ShieldCheck, ShieldX } from 'lucide-react'
import { LabFrame, Callout } from '../components/LabFrame'
import { Button } from '../../../design-system/Button'
import { Status } from '../../../design-system/Status'
import { useClass3Copy } from '../copy'
import { useI18n } from '../../../i18n'
import { VALIDATION_SCENARIOS } from '../data'
import { validateCertificate, type CheckId } from '../logic/chain'

interface ValidateProps {
  num: number
  isDone: boolean
  onComplete: () => void
  onVerdict: (correct: number, total: number) => void
  onChecks: (passed: number, total: number) => void
}

export function Validate({ num, isDone, onComplete, onVerdict, onChecks }: ValidateProps) {
  const { t } = useI18n()
  const { labs } = useClass3Copy()
  const lab = labs[num - 1]

  const [idx, setIdx] = useState(0)
  const [verdict, setVerdict] = useState<null | 'trusted' | 'reject'>(null)
  const [submitted, setSubmitted] = useState(false)
  const [correctSoFar, setCorrectSoFar] = useState(0)

  const scenario = VALIDATION_SCENARIOS[idx]
  const total = VALIDATION_SCENARIOS.length
  const answered = idx + (submitted ? 1 : 0)

  const checks = submitted ? validateCertificate(scenario.cert, scenario.ctx) : null
  const right = verdict === scenario.verdict

  const submit = () => {
    if (verdict === null) return
    setSubmitted(true)
    const checks = validateCertificate(scenario.cert, scenario.ctx)
    const passed = checks.filter((c) => c.ok).length
    const correct = right ? correctSoFar + 1 : correctSoFar
    setCorrectSoFar(correct)
    onVerdict(correct, answered)
    onChecks(passed, checks.length)
  }

  const next = () => {
    if (idx + 1 >= total) {
      onComplete()
      return
    }
    setIdx(idx + 1)
    setVerdict(null)
    setSubmitted(false)
  }

  const checkOrder: CheckId[] = [
    'signature',
    'validity',
    'hostname',
    'chain',
    'trust',
    'constraints',
    'keyUsage',
    'revocation',
  ]

  return (
    <LabFrame kicker={lab.kicker} title={lab.title} guidance={lab.guidance} completed={isDone}>
      <div className="stack-5">
        <Callout label={t('c3.validate.question')}>
          <p className="muted">{t('c3.validate.lead')}</p>
        </Callout>

        <div className="c3-panel">
          <span className="text-label">
            {t('c3.validate.scenLabel', { n: String(idx + 1).padStart(2, '0') })} · {t(`c3.validate.scen.${scenario.title}`)}
          </span>
          <div className="c3-cert">
            <dl className="c3-cert__grid">
              <CertField name="subject" value={scenario.cert.subjectCN} />
              <CertField name="issuer" value={scenario.cert.issuerCN} />
              <CertField name="serial" value={scenario.cert.serial} />
              <CertField name="valid" value={`${scenario.cert.notBefore.slice(0, 10)} → ${scenario.cert.notAfter.slice(0, 10)}`} />
              <CertField name="SAN" value={scenario.cert.san.join(', ')} />
              <CertField name="ca" value={scenario.cert.basicConstraints} />
            </dl>
          </div>
          <p className="muted">
            {t('c3.validate.scenLabel', { n: String(idx + 1).padStart(2, '0') })} · {t('c3.validate.verdictLabel')}
          </p>
        </div>

        {!submitted ? (
          <div className="row">
            <Button onClick={() => setVerdict('trusted')} success={verdict === 'trusted'} aria-pressed={verdict === 'trusted'}>
              <ShieldCheck size={16} strokeWidth={1.75} aria-hidden />
              {t('c3.validate.trustBtn')}
            </Button>
            <Button variant="secondary" onClick={() => setVerdict('reject')} success={verdict === 'reject'} aria-pressed={verdict === 'reject'}>
              <ShieldX size={16} strokeWidth={1.75} aria-hidden />
              {t('c3.validate.rejectBtn')}
            </Button>
          </div>
        ) : null}

        {!submitted ? (
          <div className="row">
            <Button onClick={submit} disabled={verdict === null}>
              <Scale size={16} strokeWidth={1.75} aria-hidden />
              {t('c3.validate.verdictLabel')}
            </Button>
          </div>
        ) : null}

        {submitted && checks ? (
          <div className="stack-3">
            <Status tone={right ? 'accent' : 'blocked'} icon={right ? 'check' : 'alert'}>
              {right ? t('c3.validate.correct') : t('c3.validate.wrong')}
            </Status>

            <div className="c3-panel">
              <span className="text-label">{t('c3.validate.checksLabel')}</span>
              <p className="muted">{t('c3.validate.checksNote')}</p>
              <ol className="c3-checks">
                {checkOrder.map((id) => {
                  const c = checks.find((x) => x.id === id)
                  if (!c) return null
                  return (
                    <li key={id} className={`c3-checks__row${c.ok ? ' is-ok' : ' is-fail'}`}>
                      <span className="c3-checks__id text-mono">{id}</span>
                      <span className={`c3-checks__mark${c.ok ? '' : ''}`}>{c.ok ? '✓' : '✕'}</span>
                      <span className="muted">{c.detail}</span>
                    </li>
                  )
                })}
              </ol>
            </div>

            <div className="row">
              <Button onClick={next}>
                {idx + 1 >= total ? t('common.continue') : t('c3.investigate.nextBtn')}
                <ArrowRight size={16} strokeWidth={1.75} aria-hidden />
              </Button>
            </div>
          </div>
        ) : null}

        {submitted ? (
          <Callout tone="neutral" label={t('c3.validate.pointLabel')}>
            <p className="muted">{t('c3.validate.pointBody')}</p>
          </Callout>
        ) : null}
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
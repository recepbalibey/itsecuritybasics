import { useState } from 'react'
import { ArrowRight, Braces } from 'lucide-react'
import { LabFrame, Callout, RuleLine } from '../components/LabFrame'
import { Button } from '../../../design-system/Button'
import { Status, Tag } from '../../../design-system/Status'
import { useClass3Copy } from '../copy'
import { useI18n } from '../../../i18n'
import { CHAIN_SCENARIOS } from '../data'
import { validateCertificate } from '../logic/chain'

interface BreakChainProps {
  num: number
  isDone: boolean
  onComplete: () => void
  onChain: (ok: boolean, root: string) => void
}

type BreakOption = 'root' | 'link' | 'expiry' | 'none'

const OPTIONS: BreakOption[] = ['root', 'link', 'expiry', 'none']

function labelOf(o: BreakOption): string {
  switch (o) {
    case 'root':
      return 'root'
    case 'link':
      return 'link'
    case 'expiry':
      return 'expiry'
    case 'none':
      return 'none'
  }
}

export function BreakChain({ num, isDone, onComplete, onChain }: BreakChainProps) {
  const { t } = useI18n()
  const { labs } = useClass3Copy()
  const lab = labs[num - 1]

  const [idx, setIdx] = useState(0)
  const [picked, setPicked] = useState<BreakOption | null>(null)
  const [submitted, setSubmitted] = useState(false)

  const scenario = CHAIN_SCENARIOS[idx]
  const total = CHAIN_SCENARIOS.length

  const checks = submitted ? validateCertificate(scenario.cert, scenario.ctx) : null
  const correct = picked === scenario.broken

  const submit = () => {
    if (picked === null) return
    setSubmitted(true)
    onChain(picked === scenario.broken, '')
  }

  const next = () => {
    if (idx + 1 >= total) {
      onComplete()
      return
    }
    setIdx(idx + 1)
    setPicked(null)
    setSubmitted(false)
  }

  return (
    <LabFrame kicker={lab.kicker} title={lab.title} guidance={lab.guidance} completed={isDone}>
      <div className="stack-5">
        <Callout label={t('c3.breakchain.question')}>
          <p className="muted">{t('c3.breakchain.lead')}</p>
        </Callout>

        <div className="c3-panel">
          <span className="text-label">
            {t('c3.breakchain.scenLabel', { n: String(idx + 1).padStart(2, '0') })}
          </span>
          <div className="c3-cert">
            <dl className="c3-cert__grid">
              <div className="c3-cert__field">
                <dt className="text-label muted">subject</dt>
                <dd className="c3-cert__val">{scenario.cert.subjectCN}</dd>
              </div>
              <div className="c3-cert__field">
                <dt className="text-label muted">issuer</dt>
                <dd className="c3-cert__val">{scenario.cert.issuerCN}</dd>
              </div>
              <div className="c3-cert__field">
                <dt className="text-label muted">serial</dt>
                <dd className="c3-cert__val">{scenario.cert.serial}</dd>
              </div>
              <div className="c3-cert__field">
                <dt className="text-label muted">valid</dt>
                <dd className="c3-cert__val">
                  {scenario.cert.notBefore.slice(0, 10)} → {scenario.cert.notAfter.slice(0, 10)}
                </dd>
              </div>
            </dl>
          </div>
        </div>

        {!submitted ? (
          <div className="stack-3">
            <span className="text-label">{t('c3.breakchain.whereLabel')}</span>
            <div className="c3-pool c3-pool--options">
              {OPTIONS.map((o) => (
                <button
                  key={o}
                  type="button"
                  className="c3-pool__item"
                  aria-pressed={picked === o}
                  onClick={() => setPicked(o)}
                >
                  {t(`c3.breakchain.options.${labelOf(o)}`)}
                </button>
              ))}
            </div>
            <div className="row">
              <Button onClick={submit} disabled={picked === null}>
                <Braces size={16} strokeWidth={1.75} aria-hidden />
                {t('c3.breakchain.checkBtn')}
              </Button>
            </div>
          </div>
        ) : (
          <div className="stack-3">
            <Status tone={correct ? 'accent' : 'blocked'} icon={correct ? 'check' : 'alert'}>
              {correct ? t('c3.breakchain.correct') : t('c3.breakchain.incorrect')}
            </Status>
            <div className="c3-panel">
              <span className="text-label muted">{t('c3.breakchain.checksLabel')}</span>
              <div className="c3-checks">
                {checks?.map((c) => (
                  <span key={c.id} className={`c3-check${c.ok ? ' is-ok' : ' is-fail'}`}>
                    <Tag tone={c.ok ? 'protected' : 'high'}>{c.id}</Tag>
                    <span className="muted">{c.ok ? '✓' : '✕'}</span>
                  </span>
                ))}
              </div>
            </div>
            <RuleLine>{t('c3.breakchain.pointBody')}</RuleLine>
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
import { useState } from 'react'
import { ArrowRight, AlertTriangle, Server } from 'lucide-react'
import { LabFrame, Callout } from '../components/LabFrame'
import { Button } from '../../../design-system/Button'
import { Status } from '../../../design-system/Status'
import { useClass7Copy } from '../copy'
import { useI18n } from '../../../i18n'
import { mitmOutcome } from '../logic/tls'
import type { MitmCheck } from '../logic/tls'
import type { Lab7Action, Lab7State } from '../types'

const CHECKS: { id: string; labelKey: string; descKey: string }[] = [
  { id: 'hostname', labelKey: 'c7.mitm.hostnameCheck', descKey: 'c7.mitm.hostnameDesc' },
  { id: 'signature', labelKey: 'c7.mitm.signatureCheck', descKey: 'c7.mitm.signatureDesc' },
  { id: 'expiry', labelKey: 'c7.mitm.expiryCheck', descKey: 'c7.mitm.expiryDesc' },
  { id: 'trust', labelKey: 'c7.mitm.trustCheck', descKey: 'c7.mitm.trustDesc' },
]

interface Props {
  num: number
  isDone: boolean
  state: Lab7State
  dispatch: (a: Lab7Action) => void
  onComplete: () => void
}

export function MitmLab({ num, isDone, dispatch, onComplete }: Props) {
  const { t } = useI18n()
  const { labs } = useClass7Copy()
  const lab = labs[num - 1]

  const [checks, setChecks] = useState<MitmCheck[]>(
    CHECKS.map((c) => ({ id: c.id, label: t(c.labelKey), enabled: false }))
  )
  const [ran, setRan] = useState(false)
  const [outcome, setOutcome] = useState<ReturnType<typeof mitmOutcome> | null>(null)
  const [blocked, setBlocked] = useState(false)

  const toggleCheck = (id: string) => {
    if (ran || isDone) return
    setChecks((prev) =>
      prev.map((c) => (c.id === id ? { ...c, enabled: !c.enabled } : c))
    )
  }

  const handleRunAttack = () => {
    const result = mitmOutcome(checks, true, true)
    setOutcome(result)
    setRan(true)
    if (result.blocked) {
      setBlocked(true)
      dispatch({ type: 'ADD_MITM', ok: true })
    }
  }

  const handleRetry = () => {
    setChecks(CHECKS.map((c) => ({ id: c.id, label: t(c.labelKey), enabled: false })))
    setRan(false)
    setOutcome(null)
    setBlocked(false)
  }

  return (
    <LabFrame kicker={lab.kicker} title={lab.title} guidance={lab.guidance} completed={isDone}>
      <div className="stack-5">
        <Callout label={t('c7.mitm.lead')}>
          <p className="muted">{t('c7.mitm.desc')}</p>
        </Callout>

        <div className="c6-mission__topology">
          <div className="c6-mission__zone c6-mission__zone--internal">
            <span className="text-label">ALICE</span>
          </div>
          <span className="muted">→</span>
          <div className="c6-mission__zone c6-mission__zone--internet" style={{ borderColor: ran && blocked ? 'var(--color-accent)' : 'var(--color-warning)' }}>
            <span className="text-label">
              <AlertTriangle size={12} strokeWidth={1.5} aria-hidden style={{ marginRight: 4 }} />
              EVE
            </span>
          </div>
          <span className="muted">→</span>
          <div className="c6-mission__zone c6-mission__zone--internal">
            <span className="text-label">
              <Server size={12} strokeWidth={1.5} aria-hidden style={{ marginRight: 4 }} />
              {t('c7.mitm.bank')}
            </span>
          </div>
        </div>

        <div className="c2-panel">
          <span className="text-label">{t('c7.mitm.checksTitle')}</span>
          <p className="muted">{t('c7.mitm.checksLead')}</p>
          <div className="stack-2" style={{ marginTop: 'var(--space-2)' }}>
            {checks.map((check) => {
              const def = CHECKS.find((c) => c.id === check.id)!
              return (
                <label key={check.id} className="row" style={{ gap: 'var(--space-2)', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={check.enabled}
                    onChange={() => toggleCheck(check.id)}
                    disabled={ran || isDone}
                  />
                  <div>
                    <span className="text-label">{t(def.labelKey)}</span>
                    <span className="muted" style={{ display: 'block' }}>{t(def.descKey)}</span>
                  </div>
                </label>
              )
            })}
          </div>
        </div>

        {!ran ? (
          <div className="row">
            <Button onClick={handleRunAttack} disabled={isDone}>
              {t('c7.mitm.runAttack')}
            </Button>
          </div>
        ) : null}

        {outcome ? (
          <>
            {outcome.blocked ? (
              <Status tone="accent" icon="check">
                {t('c7.mitm.attackBlocked')}: {outcome.failedChecks.map((c) => t('c7.mitm.' + c)).join(', ')}
              </Status>
            ) : (
              <Status tone="neutral" icon="info">
                {t('c7.mitm.attackSucceeded')}
              </Status>
            )}

            {!outcome.blocked ? (
              <div className="row">
                <Button onClick={handleRetry}>
                  {t('c7.mitm.retry')}
                </Button>
              </div>
            ) : null}
          </>
        ) : null}

        {blocked ? (
          <div className="row">
            <Button onClick={onComplete}>
              {t('c7.common.continue')}
              <ArrowRight size={16} strokeWidth={1.75} aria-hidden />
            </Button>
          </div>
        ) : null}
      </div>
    </LabFrame>
  )
}

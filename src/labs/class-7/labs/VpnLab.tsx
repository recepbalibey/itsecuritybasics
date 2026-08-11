import { useState } from 'react'
import { ArrowRight, Lock } from 'lucide-react'
import { LabFrame, Callout } from '../components/LabFrame'
import { Button } from '../../../design-system/Button'
import { Status } from '../../../design-system/Status'
import { useClass7Copy } from '../copy'
import { useI18n } from '../../../i18n'
import { VPN_DEBUNK } from '../data'
import type { Lab7Action, Lab7State } from '../types'

const ATTACKERS = [
  { id: 'wifi', index: 0 },
  { id: 'isp', index: 1 },
  { id: 'provider', index: 2 },
  { id: 'server', index: 3 },
  { id: 'malware', index: 4 },
]

interface Props {
  num: number
  isDone: boolean
  state: Lab7State
  dispatch: (a: Lab7Action) => void
  onComplete: () => void
}

export function VpnLab({ num, isDone, dispatch, onComplete }: Props) {
  const { t } = useI18n()
  const { labs } = useClass7Copy()
  const lab = labs[num - 1]

  const [phase, setPhase] = useState<1 | 2 | 3>(1)
  const [showVpn, setShowVpn] = useState(false)
  const [attackerIdx, setAttackerIdx] = useState(0)
  const [attackerAnswers, setAttackerAnswers] = useState<Record<number, boolean | null>>({})
  const [attackerFeedback, setAttackerFeedback] = useState<string | null>(null)
  const [allAttackersDone, setAllAttackersDone] = useState(false)
  const [dispatched, setDispatched] = useState(false)

  const handleAttackerAnswer = (answer: boolean) => {
    const attacker = VPN_DEBUNK[attackerIdx]
    const correct = answer === attacker.canSee
    setAttackerAnswers((prev) => ({ ...prev, [attackerIdx]: answer }))
    setAttackerFeedback(attacker.reason)

    const nextIdx = attackerIdx + 1
    if (nextIdx >= VPN_DEBUNK.length) {
      setAllAttackersDone(true)
      if (!dispatched) {
        dispatch({ type: 'ADD_VPN', ok: correct })
        setDispatched(true)
      }
    } else {
      setTimeout(() => {
        setAttackerIdx(nextIdx)
        setAttackerFeedback(null)
      }, 2000)
    }
  }

  const canContinue = (phase === 3) || (allAttackersDone && phase === 2 && !isDone)

  return (
    <LabFrame kicker={lab.kicker} title={lab.title} guidance={lab.guidance} completed={isDone}>
      <div className="stack-5">
        <div className="c4-modes" role="tablist" aria-label={t('c7.vpn.phasesLabel')}>
          <button
            type="button"
            role="tab"
            aria-selected={phase === 1}
            className={'c4-modes__btn' + (phase === 1 ? ' is-active' : '')}
            onClick={() => setPhase(1)}
          >
            {t('c7.vpn.phase1Tab')}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={phase === 2}
            className={'c4-modes__btn' + (phase === 2 ? ' is-active' : '')}
            onClick={() => setPhase(2)}
          >
            {t('c7.vpn.phase2Tab')}{allAttackersDone ? ' ✓' : ''}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={phase === 3}
            className={'c4-modes__btn' + (phase === 3 ? ' is-active' : '')}
            onClick={() => setPhase(3)}
          >
            {t('c7.vpn.phase3Tab')}
          </button>
        </div>

        {phase === 1 ? (
          <>
            <Callout label={t('c7.vpn.phase1Title')}>
              <p className="muted">{t('c7.vpn.phase1Lead')}</p>
            </Callout>

            <div className="row" style={{ gap: 'var(--space-2)' }}>
              <Button
                variant={!showVpn ? 'primary' : 'secondary'}
                onClick={() => setShowVpn(false)}
              >
                {t('c7.vpn.withoutVpn')}
              </Button>
              <Button
                variant={showVpn ? 'primary' : 'secondary'}
                onClick={() => setShowVpn(true)}
              >
                {t('c7.vpn.withVpn')}
              </Button>
            </div>

            <div className="c6-mission__topology" style={{ marginTop: 'var(--space-2)' }}>
              <div className="c6-mission__zone c6-mission__zone--internal">
                <span className="text-label">{t('c7.vpn.laptop')}</span>
              </div>
              <span className="muted">→</span>
              {showVpn ? (
                <>
                  <div className="c6-mission__zone c6-mission__zone--internet" style={{ borderColor: 'var(--color-accent)', borderStyle: 'dashed' }}>
                    <span className="text-label" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-1)' }}>
                      <Lock size={12} strokeWidth={1.5} aria-hidden />
                      {t('c7.vpn.tunnel')}
                    </span>
                  </div>
                  <span className="muted">→</span>
                  <div className="c6-mission__zone c6-mission__zone--dmz">
                    <span className="text-label">{t('c7.vpn.gateway')}</span>
                  </div>
                </>
              ) : (
                <div className="c6-mission__zone c6-mission__zone--internet">
                  <span className="text-label">{t('c7.vpn.isp')}</span>
                </div>
              )}
              <span className="muted">→</span>
              <div className="c6-mission__zone c6-mission__zone--internal">
                <span className="text-label">{t('c7.vpn.server')}</span>
              </div>
            </div>

            {showVpn ? (
              <Status tone="accent" icon="check">
                {t('c7.vpn.tunnelExplain')}
              </Status>
            ) : (
              <Status tone="neutral" icon="info">
                {t('c7.vpn.noVpnExplain')}
              </Status>
            )}

            <div className="row">
              <Button onClick={() => setPhase(2)}>
                {t('c7.vpn.nextPhase')}
                <ArrowRight size={16} strokeWidth={1.75} aria-hidden />
              </Button>
            </div>
          </>
        ) : phase === 2 ? (
          <>
            <Callout label={t('c7.vpn.phase2Title')}>
              <p className="muted">{t('c7.vpn.phase2Lead')}</p>
            </Callout>

            {!allAttackersDone ? (
              <>
                <div className="c2-panel">
                  <span className="text-label">
                    {t('c7.vpn.attackerLabel')} {attackerIdx + 1}/{VPN_DEBUNK.length}
                  </span>
                  <div className="stack-2" style={{ marginTop: 'var(--space-2)' }}>
                    <span className="text-section">
                      {t(`c7.vpn.attacker.${ATTACKERS[attackerIdx].id}`)}
                    </span>
                    <p className="muted">{t('c7.vpn.attackerQuestion')}</p>
                  </div>

                  {attackerAnswers[attackerIdx] === undefined ? (
                    <div className="row" style={{ gap: 'var(--space-2)', marginTop: 'var(--space-3)' }}>
                      <Button onClick={() => handleAttackerAnswer(true)}>
                        {t('c7.vpn.yes')}
                      </Button>
                      <Button onClick={() => handleAttackerAnswer(false)}>
                        {t('c7.vpn.no')}
                      </Button>
                    </div>
                  ) : null}
                </div>

                {attackerFeedback ? (
                  <Status
                    tone={attackerAnswers[attackerIdx] === VPN_DEBUNK[attackerIdx].canSee ? 'accent' : 'neutral'}
                    icon={attackerAnswers[attackerIdx] === VPN_DEBUNK[attackerIdx].canSee ? 'check' : 'info'}
                  >
                    {attackerFeedback}
                  </Status>
                ) : null}
              </>
            ) : (
              <Status tone="accent" icon="check">
                {t('c7.vpn.allAttackersDone')}
              </Status>
            )}
          </>
        ) : (
          <>
            <Callout label={t('c7.vpn.phase3Title')}>
              <p className="muted">{t('c7.vpn.phase3Lead')}</p>
            </Callout>

            <div className="c6-state__comparison">
              <div className="c2-panel">
                <span className="text-label">{t('c7.vpn.transportMode')}</span>
                <div className="stack-2" style={{ marginTop: 'var(--space-2)' }}>
                  <div className="c6-state__row">
                    <span className="text-label muted">{t('c7.vpn.layer')}:</span>
                    <span className="tag tag--neutral">{t('c7.vpn.transport')}</span>
                  </div>
                  <div className="c6-state__row">
                    <span className="text-label muted">{t('c7.vpn.payload')}:</span>
                    <span className="tag tag--accent">{t('c7.vpn.encrypted')}</span>
                  </div>
                  <div className="c6-state__row">
                    <span className="text-label muted">{t('c7.vpn.header')}:</span>
                    <span className="tag tag--neutral">{t('c7.vpn.visible')}</span>
                  </div>
                  <p className="muted">{t('c7.vpn.transportExplain')}</p>
                </div>
              </div>

              <div className="c2-panel">
                <span className="text-label">{t('c7.vpn.tunnelMode')}</span>
                <div className="stack-2" style={{ marginTop: 'var(--space-2)' }}>
                  <div className="c6-state__row">
                    <span className="text-label muted">{t('c7.vpn.layer')}:</span>
                    <span className="tag tag--neutral">{t('c7.vpn.tunnel')}</span>
                  </div>
                  <div className="c6-state__row">
                    <span className="text-label muted">{t('c7.vpn.payload')}:</span>
                    <span className="tag tag--accent">{t('c7.vpn.encrypted')}</span>
                  </div>
                  <div className="c6-state__row">
                    <span className="text-label muted">{t('c7.vpn.header')}:</span>
                    <span className="tag tag--accent">{t('c7.vpn.encrypted')}</span>
                  </div>
                  <p className="muted">{t('c7.vpn.tunnelExplain2')}</p>
                </div>
              </div>
            </div>
          </>
        )}

        {canContinue ? (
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

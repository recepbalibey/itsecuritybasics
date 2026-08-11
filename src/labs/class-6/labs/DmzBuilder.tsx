import { useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { LabFrame, Callout } from '../components/LabFrame'
import { Button } from '../../../design-system/Button'
import { Status } from '../../../design-system/Status'
import { useClass6Copy } from '../copy'
import { useI18n } from '../../../i18n'
import { checkDmzPlacement, checkDmzPolicy } from '../logic/topology'
import { NETWORK_NODES, DMZ_REQUIREMENTS } from '../data'
import type { Zone } from '../logic/topology'
import type { Lab6Action, Lab6State } from '../types'

const ZONES: Zone[] = ['INTERNET', 'DMZ', 'INTERNAL']

interface Props {
  num: number
  isDone: boolean
  state: Lab6State
  dispatch: (a: Lab6Action) => void
  onComplete: () => void
}

export function DmzBuilder({ num, isDone, dispatch, onComplete }: Props) {
  const { t } = useI18n()
  const { labs } = useClass6Copy()
  const lab = labs[num - 1]

  const [phase, setPhase] = useState<1 | 2>(1)
  const [placements, setPlacements] = useState<Record<string, Zone>>({})
  const [placementResults, setPlacementResults] = useState<ReturnType<typeof checkDmzPlacement> | null>(null)
  const [placementChecked, setPlacementChecked] = useState(false)

  const [policySelections, setPolicySelections] = useState<Set<number>>(new Set())
  const [policyResults, setPolicyResults] = useState<ReturnType<typeof checkDmzPolicy> | null>(null)
  const [policyChecked, setPolicyChecked] = useState(false)

  const canContinue = placementChecked && policyChecked && !isDone

  const handlePlacement = (nodeId: string, zone: Zone) => {
    if (placementChecked || isDone) return
    setPlacements((prev) => ({ ...prev, [nodeId]: zone }))
  }

  const handleCheckPlacement = () => {
    const results = checkDmzPlacement(
      Object.entries(placements).map(([nodeId, zone]) => ({ nodeId, zone })),
    )
    setPlacementResults(results)
    setPlacementChecked(true)
  }

  const togglePolicy = (idx: number) => {
    if (policyChecked || isDone) return
    setPolicySelections((prev) => {
      const next = new Set(prev)
      if (next.has(idx)) next.delete(idx)
      else next.add(idx)
      return next
    })
  }

  const handleCheckPolicy = () => {
    const selected = Array.from(policySelections).map((idx) => ({ ...DMZ_REQUIREMENTS[idx] }))
    const results = checkDmzPolicy(selected, DMZ_REQUIREMENTS)
    setPolicyResults(results)
    setPolicyChecked(true)
    dispatch({ type: 'ADD_DMZ', ok: results.correct === results.total })
  }

  return (
    <LabFrame kicker={lab.kicker} title={lab.title} guidance={lab.guidance} completed={isDone}>
      <div className="stack-5">
        <div className="c4-modes" role="tablist" aria-label="DMZ phases">
          <button
            type="button"
            role="tab"
            aria-selected={phase === 1}
            className={`c4-modes__btn${phase === 1 ? ' is-active' : ''}`}
            onClick={() => setPhase(1)}
          >
            {t('c6.dmz.placementTitle')}{placementChecked ? ' ✓' : ''}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={phase === 2}
            className={`c4-modes__btn${phase === 2 ? ' is-active' : ''}`}
            onClick={() => setPhase(2)}
          >
            {t('c6.dmz.policyTitle')}{policyChecked ? ' ✓' : ''}
          </button>
        </div>

        {phase === 1 ? (
          <>
            <Callout label={t('c6.dmz.placementLead')}>
              <p className="muted">{t('c6.dmz.placementDesc')}</p>
            </Callout>

            <div className="c6-dmz__builder">
              {NETWORK_NODES.map((node) => (
                <div key={node.id} className="c6-dmz__node-row">
                  <span className="text-label">{node.label}</span>
                  <span className="mono muted">{node.ip}</span>
                  <select className="input"
                    value={placements[node.id] || ''}
                    onChange={(e) => handlePlacement(node.id, e.target.value as Zone)}
                    disabled={placementChecked || isDone}
                  >
                    <option value="" disabled>{t('c6.dmz.selectZone')}</option>
                    {ZONES.map((z) => (
                      <option key={z} value={z}>
                        {t(`c6.dmz.zone.${z.toLowerCase()}`)}
                      </option>
                    ))}
                  </select>
                  {placementResults ? (
                    <span
                      className={'tag' + (placementResults.find((r) => r.nodeId === node.id)?.correct ? ' tag--accent' : ' tag--neutral')}
                    >
                      {placementResults.find((r) => r.nodeId === node.id)?.correct
                        ? t('c6.dmz.correct')
                        : t('c6.dmz.incorrect')}
                    </span>
                  ) : null}
                </div>
              ))}
            </div>

            {!placementChecked ? (
              <div className="row">
                <Button
                  onClick={handleCheckPlacement}
                  disabled={Object.keys(placements).length < NETWORK_NODES.length || isDone}
                >
                  {t('c6.dmz.checkPlacementBtn')}
                </Button>
              </div>
            ) : (
              <Status tone="accent" icon="check">
                {t('c6.dmz.placementDone')}
              </Status>
            )}
          </>
        ) : (
          <>
            <Callout label={t('c6.dmz.policyLead')}>
              <p className="muted">{t('c6.dmz.policyDesc')}</p>
            </Callout>

            <div className="c6-dmz__policy">
              {DMZ_REQUIREMENTS.map((req, i) => (
                <label key={i} className="c5-evidence__item">
                  <input
                    type="checkbox"
                    checked={policySelections.has(i)}
                    onChange={() => togglePolicy(i)}
                    disabled={policyChecked || isDone}
                  />
                  <div>
                    <span className="text-label">
                      {t('c6.dmz.policyFrom', { from: req.from })} → {t('c6.dmz.policyTo', { to: req.to })} : {req.port} ({req.protocol})
                    </span>
                    <span className={'tag' + (req.required ? ' tag--accent' : ' tag--neutral')} style={{ marginLeft: 'var(--space-2)' }}>
                      {req.required ? t('c6.dmz.required') : t('c6.dmz.optional')}
                    </span>
                  </div>
                </label>
              ))}
            </div>

            {!policyChecked ? (
              <div className="row">
                <Button onClick={handleCheckPolicy} disabled={isDone}>
                  {t('c6.dmz.checkPolicyBtn')}
                </Button>
              </div>
            ) : policyResults ? (
              <Status tone={policyResults.correct === policyResults.total ? 'accent' : 'neutral'} icon={policyResults.correct === policyResults.total ? 'check' : 'info'}>
                {t('c6.dmz.policyResult', { correct: policyResults.correct, total: policyResults.total })}
              </Status>
            ) : null}
          </>
        )}

        {canContinue ? (
          <div className="row">
            <Button onClick={onComplete}>
              {t('c6.common.continue')}
              <ArrowRight size={16} strokeWidth={1.75} aria-hidden />
            </Button>
          </div>
        ) : null}
      </div>
    </LabFrame>
  )
}

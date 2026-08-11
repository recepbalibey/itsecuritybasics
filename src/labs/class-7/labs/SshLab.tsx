import { useState } from 'react'
import { ArrowRight, Shield, AlertTriangle } from 'lucide-react'
import { LabFrame, Callout } from '../components/LabFrame'
import { Button } from '../../../design-system/Button'
import { Status } from '../../../design-system/Status'
import { useClass7Copy } from '../copy'
import { useI18n } from '../../../i18n'
import { checkSshHostKey, SSH_SCENARIOS } from '../logic/protocol'
import type { Lab7Action, Lab7State } from '../types'

interface Props {
  num: number
  isDone: boolean
  state: Lab7State
  dispatch: (a: Lab7Action) => void
  onComplete: () => void
}

export function SshLab({ num, isDone, dispatch, onComplete }: Props) {
  const { t } = useI18n()
  const { labs } = useClass7Copy()
  const lab = labs[num - 1]

  const [phase, setPhase] = useState<1 | 2 | 3>(1)
  const [scenarioIdx, setScenarioIdx] = useState(0)
  const [action, setAction] = useState<'trust' | 'reject' | null>(null)
  const [feedback, setFeedback] = useState<string | null>(null)
  const [scenariosDone, setScenariosDone] = useState(false)
  const [dispatched, setDispatched] = useState(false)

  const scenario = SSH_SCENARIOS[scenarioIdx]

  const handleAction = (act: 'trust' | 'reject') => {
    const result = checkSshHostKey(scenario, act)
    setAction(act)
    setFeedback(result.explanation)
    dispatch({ type: 'ADD_SSH', ok: result.correct })

    setTimeout(() => {
      if (scenarioIdx + 1 >= SSH_SCENARIOS.length) {
        setScenariosDone(true)
        if (!dispatched) {
          dispatch({ type: 'ADD_SSH', ok: true })
          setDispatched(true)
        }
      } else {
        setScenarioIdx((i) => i + 1)
        setAction(null)
        setFeedback(null)
      }
    }, 1800)
  }

  const canContinue = scenariosDone && !isDone

  return (
    <LabFrame kicker={lab.kicker} title={lab.title} guidance={lab.guidance} completed={isDone}>
      <div className="stack-5">
        <div className="c6-mission__topology">
          <div className="c6-mission__zone c6-mission__zone--internal">
            <span className="text-label">{t('c7.ssh.laptop')}</span>
          </div>
          <span className="muted">{t('c7.ssh.connection')}</span>
          <div className="c6-mission__zone c6-mission__zone--internal">
            <span className="text-label">{t('c7.ssh.server')}</span>
          </div>
        </div>

        <div className="c4-modes" role="tablist" aria-label={t('c7.ssh.phasesLabel')}>
          {[1, 2, 3].map((p) => (
            <button
              key={p}
              type="button"
              role="tab"
              aria-selected={phase === p}
              className={'c4-modes__btn' + (phase === p ? ' is-active' : '')}
              onClick={() => setPhase(p as 1 | 2 | 3)}
            >
              {t(`c7.ssh.phase${p}Tab`)}{p === 2 && scenariosDone ? ' ✓' : ''}
            </button>
          ))}
        </div>

        {phase === 1 ? (
          <>
            <Callout label={t('c7.ssh.phase1Title')}>
              <p className="muted">{t('c7.ssh.phase1Lead')}</p>
            </Callout>

            <div className="c2-panel">
              <span className="text-label">
                {t('c7.ssh.scenarioLabel')} {scenarioIdx + 1}/{SSH_SCENARIOS.length}
              </span>
              <div className="stack-2" style={{ marginTop: 'var(--space-2)' }}>
                <div className="c6-state__row">
                  <span className="text-label">{t('c7.ssh.presentedFingerprint')}:</span>
                  <span className="mono">{scenario.presentedFingerprint}</span>
                </div>
              </div>

              {action === null ? (
                <div className="row" style={{ gap: 'var(--space-2)', marginTop: 'var(--space-3)' }}>
                  <Button onClick={() => handleAction('trust')} variant="secondary">
                    <Shield size={14} strokeWidth={1.75} aria-hidden />
                    {t('c7.ssh.trust')}
                  </Button>
                  <Button onClick={() => handleAction('reject')} variant="secondary">
                    <AlertTriangle size={14} strokeWidth={1.75} aria-hidden />
                    {t('c7.ssh.reject')}
                  </Button>
                </div>
              ) : null}
            </div>

            {feedback ? (
              <Status
                tone={action === scenario.correctAction ? 'accent' : 'neutral'}
                icon={action === scenario.correctAction ? 'check' : 'info'}
              >
                {feedback}
              </Status>
            ) : null}
          </>
        ) : phase === 2 ? (
          <>
            <Callout label={t('c7.ssh.phase2Title')}>
              <p className="muted">{t('c7.ssh.phase2Lead')}</p>
            </Callout>

            {!scenariosDone ? (
              <div className="c2-panel">
                <span className="text-label">
                  {t('c7.ssh.scenarioLabel')} {scenarioIdx + 1}/{SSH_SCENARIOS.length}
                </span>
                <div className="stack-2" style={{ marginTop: 'var(--space-2)' }}>
                  <div className="c6-state__row">
                    <span className="text-label">{t('c7.ssh.expectedFingerprint')}:</span>
                    <span className="mono">{scenario.expectedFingerprint}</span>
                  </div>
                  <div className="c6-state__row">
                    <span className="text-label">{t('c7.ssh.presentedFingerprint')}:</span>
                    <span className="mono" style={{ color: 'var(--color-warning)' }}>{scenario.presentedFingerprint}</span>
                  </div>
                </div>

                <div style={{ marginTop: 'var(--space-2)' }}>
                  <Status tone="neutral" icon="info">
                    {t('c7.ssh.mismatchWarning')}
                  </Status>
                </div>

                {action === null ? (
                  <div className="row" style={{ gap: 'var(--space-2)', marginTop: 'var(--space-3)' }}>
                    <Button onClick={() => handleAction('trust')} variant="secondary">
                      <Shield size={14} strokeWidth={1.75} aria-hidden />
                      {t('c7.ssh.trust')}
                    </Button>
                    <Button onClick={() => handleAction('reject')} variant="secondary">
                      <AlertTriangle size={14} strokeWidth={1.75} aria-hidden />
                      {t('c7.ssh.reject')}
                    </Button>
                  </div>
                ) : null}
              </div>
            ) : null}

            {feedback ? (
              <Status
                tone={action === scenario.correctAction ? 'accent' : 'neutral'}
                icon={action === scenario.correctAction ? 'check' : 'info'}
              >
                {feedback}
              </Status>
            ) : null}
          </>
        ) : (
          <>
            <Callout label={t('c7.ssh.phase3Title')}>
              <p className="muted">{t('c7.ssh.phase3Lead')}</p>
            </Callout>

            <div className="c2-panel">
              <span className="text-label">{t('c7.ssh.knownHosts')}</span>
              <div className="stack-2" style={{ marginTop: 'var(--space-2)' }}>
                <div className="c6-state__row">
                  <span className="mono muted">server.example.com</span>
                  <span className="mono">SHA256:ABC12...</span>
                </div>
                <p className="muted">{t('c7.ssh.knownHostsExplain')}</p>
              </div>
            </div>

            <Status tone="accent" icon="check">
              {t('c7.ssh.phase3Done')}
            </Status>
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

import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Play, ShieldCheck } from 'lucide-react'
import { LabFrame, Callout, Hint } from '../components/LabFrame'
import { Button } from '../../../design-system/Button'
import { Status } from '../../../design-system/Status'
import { useClass4Copy } from '../copy'
import { useI18n } from '../../../i18n'
import { defaultConfig, simulateAttack, configScore, attackPath, type FinalConfig, type AttackReport, type ConfigScore } from '../logic/blast'
import type { Lab4Action, Lab4State } from '../types'

interface Props {
  num: number
  isDone: boolean
  state: Lab4State
  dispatch: (a: Lab4Action) => void
  onComplete: () => void
  onExit: () => void
}

export function BlastRadius({ num, isDone, state, dispatch, onComplete }: Props) {
  const { t } = useI18n()
  const { labs } = useClass4Copy()
  const lab = labs[num - 1]

  const [config, setConfig] = useState<FinalConfig>(defaultConfig())
  const [report, setReport] = useState<AttackReport | null>(null)
  const [score, setScore] = useState<ConfigScore | null>(null)
  const [hint, setHint] = useState(0)

  const run = () => {
    const rep = simulateAttack(config)
    const sc = configScore(config)
    setReport(rep)
    setScore(sc)
    const blocked = rep.attempts.filter((a) => !a.reached && a.id > 1).length
    dispatch({
      type: 'SET_FINAL',
      blocked,
      protected: rep.protectedCount,
      total: rep.totalCritical,
      score: sc.total,
      max: sc.max,
      approved: rep.blastRadius === 0,
    })
  }

  const path = report ? attackPath(config, report) : []

  if (isDone) {
    return (
      <LabFrame kicker={lab.kicker} title={lab.title} guidance={lab.guidance} completed>
        <div className="stack-5">
          <div className="c2-heroq">
            <ShieldCheck size={20} strokeWidth={1.5} aria-hidden />
            <h3 className="text-section">{t('c4.blast.debriefTitle')}</h3>
          </div>
          <p className="muted">{t('c4.blast.debriefLead')}</p>
          <div className="c4-meta">
            <div className="c4-meta__item">
              <span className="text-label muted">{t('c4.blast.blastRadiusLabel')}</span>
              <span className="c4-meta__val">{state.finalTotal > 0 ? state.finalTotal - state.finalProtected : '-'}</span>
            </div>
            <div className="c4-meta__item">
              <span className="text-label muted">{t('c4.blast.protectedLabel')}</span>
              <span className="c4-meta__val">{state.finalProtected}</span>
            </div>
            <div className="c4-meta__item">
              <span className="text-label muted">{t('c4.blast.criticalLabel')}</span>
              <span className="c4-meta__val">{state.finalTotal}</span>
            </div>
          </div>
          <Status tone={state.finalApproved ? 'accent' : 'muted'} icon={state.finalApproved ? 'check' : 'info'}>
            {state.finalApproved ? t('c4.blast.approved') : t('c4.blast.notApproved')}
          </Status>
          <div className="row">
            <Link to="/class/5" className="btn btn--primary" style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 'var(--space-2)' }}>
              {t('c4.blast.cta')}
              <ArrowRight size={16} strokeWidth={1.75} aria-hidden />
            </Link>
          </div>
        </div>
      </LabFrame>
    )
  }

  const help = (vals: readonly string[], key: string, labelKey: string, current: string, on: (v: string) => void) => (
    <div className="c4-config__row">
      <span className="c4-config__label muted">{t('c4.blast.' + labelKey)}</span>
      <div className="c4-config__opts">
        {vals.map((v) => (
          <button
            key={v}
            type="button"
            className={`c4-config__opt${current === v ? ' is-selected' : ''}`}
            onClick={() => on(v)}
            aria-pressed={current === v}
          >
            {t('c4.blast.' + key + '.' + v)}
          </button>
        ))}
      </div>
    </div>
  )

  const binHelp = (labelKey: string, val: boolean, on: (v: boolean) => void, key: string) => (
    <div className="c4-config__row">
      <span className="c4-config__label muted">{t('c4.blast.' + labelKey)}</span>
      <div className="c4-config__opts">
        {([true, false] as const).map((v) => (
          <button
            key={String(v)}
            type="button"
            className={`c4-config__opt${val === v ? ' is-selected' : ''}`}
            onClick={() => on(v)}
            aria-pressed={val === v}
          >
            {t('c4.blast.' + key + '.' + String(v))}
          </button>
        ))}
      </div>
    </div>
  )

  return (
    <LabFrame kicker={lab.kicker} title={lab.title} guidance={lab.guidance} completed={isDone}>
      <div className="stack-5">
        <Callout label={t('c4.blast.question')}>
          <p className="muted">{t('c4.blast.lead')}</p>
        </Callout>

        {/* ---- Config ---- */}
        <Callout label={t('c4.blast.configTitle')}>
          <div className="c4-config">
            {help(['weak','good','strong'], 'pass', 'passLabel', config.passwordPolicy, (v) => setConfig({...config, passwordPolicy: v as FinalConfig['passwordPolicy']}))}
            {help(['none','sms','totp','key'], 'mfa', 'mfaLabel', config.mfa, (v) => setConfig({...config, mfa: v as FinalConfig['mfa']}))}
            {help(['plaintext','encrypted','hashed','password-hash'], 'storage', 'storageLabel', config.storage, (v) => setConfig({...config, storage: v as FinalConfig['storage']}))}
            {help(['shared-admin','role-based'], 'role', 'rolesLabel', config.roleDesign, (v) => setConfig({...config, roleDesign: v as FinalConfig['roleDesign']}))}
            {binHelp('leastLabel', config.leastPrivilege, (v) => setConfig({...config, leastPrivilege: v}), 'least')}
            {binHelp('denyLabel', config.defaultDeny, (v) => setConfig({...config, defaultDeny: v}), 'deny')}
          </div>
        </Callout>

        <div className="row">
          <Button onClick={run}>
            <Play size={16} strokeWidth={1.75} aria-hidden />
            {t('c4.blast.runAttackBtn')}
          </Button>
          <button type="button" className="iconbtn" onClick={() => setHint((h) => Math.min(h + 1, 2))} disabled={hint >= 2} title="hint">?</button>
        </div>
        <Hint visible={hint >= 1} label="Hint">
          <p className="muted">{t('c4.blast.notApproved')}</p>
        </Hint>

        {/* ---- Results ---- */}
        {report ? (
          <>
            <div className="c4-divider" />
            <span className="text-label">{t('c4.blast.attemptTableTitle')}</span>
            <div className="stack-2">
              {report.attempts.map((a) => (
                <div key={a.id} className={`c4-attempt__row${a.reached ? ' is-reached' : ' is-blocked'}`}>
                  <span className="text-mono">{a.id}</span>
                  <span className="text-label">{a.id === 1 ? t('c4.blast.attemptId.login') : a.id === 2 ? t('c4.blast.attemptId.customerData') : a.id === 3 ? t('c4.blast.attemptId.sourceCode') : a.id === 4 ? t('c4.blast.attemptId.finance') : a.id === 5 ? t('c4.blast.attemptId.prod') : a.id === 6 ? t('c4.blast.attemptId.backups') : t('c4.blast.attemptId.accounts')}</span>
                  <Status tone={a.reached ? 'blocked' : 'muted'} icon={a.reached ? 'alert' : 'off'}>
                    {a.reached ? t('c4.blast.resultSuccess') : t('c4.blast.resultBlocked')}
                    <span className="muted" style={{ fontSize: 11, marginLeft: 6 }}>{t('c4.blast.reason.' + a.reason)}</span>
                  </Status>
                </div>
              ))}
            </div>

            <Callout label={t('c4.blast.pathTitle')}>
              <div className="c4-path hologram-zone" style={{ padding: 'var(--space-2)', borderRadius: 'var(--radius)' }}>
                {path.map((n, i) => (
                  <div key={n.id}>
                    <span className={`c4-path__node is-${n.status}`}>{n.id}</span>
                    {i < path.length - 1 ? <span className="c4-path__arrow">→</span> : null}
                  </div>
                ))}
              </div>
            </Callout>

            {score ? (
              <div className="stack-2">
                <div className="c2-heroq">
                  <ShieldCheck size={20} strokeWidth={1.5} aria-hidden />
                  <h3 className="text-section">{t('c4.blast.scoreTitle')}</h3>
                </div>
                <p className="muted">{t('c4.blast.scoreSub')}</p>
                <div className="c2-panel">
                  {score.dimensions.map((dim) => (
                    <div key={dim.id} className="c4-score__dim">
                      <span className="text-label muted">{t('c4.blast.dim.' + dim.id)}</span>
                      <div className="c4-score__bar">
                        <div className="c4-score__fill" style={{ width: `${(dim.value / dim.max) * 100}%` }} />
                      </div>
                      <span className="c4-score__num">{dim.value}/{dim.max}</span>
                    </div>
                  ))}
                  <div className="c4-score__dim">
                    <span className="text-label">Total</span>
                    <div className="c4-score__bar">
                      <div className="c4-score__fill" style={{ width: `${(score.total / score.max) * 100}%` }} />
                    </div>
                    <span className="c4-score__num">{score.total}/{score.max}</span>
                  </div>
                </div>
                <Status tone={score.total >= 70 ? 'accent' : score.total >= 40 ? 'neutral' : 'muted'} icon={score.total >= 70 ? 'check' : 'info'}>
                  {score.total >= 70 ? t('c4.blast.scoreStrong') : score.total >= 40 ? t('c4.blast.scoreMid') : t('c4.blast.scoreWeak')}
                </Status>
              </div>
            ) : null}

            <div className="row">
              {report !== null ? (
                <Button onClick={() => { onComplete() }}>
                  {t('c4.common.continue')}
                  <ArrowRight size={16} strokeWidth={1.75} aria-hidden />
                </Button>
              ) : null}
            </div>
          </>
        ) : null}
      </div>
    </LabFrame>
  )
}

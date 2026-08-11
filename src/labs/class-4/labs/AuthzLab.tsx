import { useState } from 'react'
import { ArrowRight, Play } from 'lucide-react'
import { LabFrame, Callout } from '../components/LabFrame'
import { Button } from '../../../design-system/Button'
import { Status } from '../../../design-system/Status'
import { useClass4Copy } from '../copy'
import { useI18n } from '../../../i18n'
import { can, overprivilegedCells, missingCells, type AccessAction } from '../logic/access'
import { starterCells, MATRIX_BASELINE, MATRIX_ACTIONS, MATRIX_ROLES, MATRIX_RESOURCES, LEAST_PRIV_OPTIONS, LEAST_PRIV_REQUIRED } from '../data'
import type { Lab4Action, Lab4State } from '../types'

interface Props {
  num: number
  isDone: boolean
  state: Lab4State
  dispatch: (a: Lab4Action) => void
  onComplete: () => void
}

export function AuthzLab({ num, isDone, dispatch, onComplete }: Props) {
  const { t } = useI18n()
  const { labs } = useClass4Copy()
  const lab = labs[num - 1]

  const [cells, setCells] = useState(() =>
    starterCells().map((c) => ({ ...c, allowed: c.allowed })),
  )
  const [resource, setResource] = useState('course-material')
  const [checked, setChecked] = useState(false)
  const [over, setOver] = useState(0)
  const [missing, setMissing] = useState(0)
  const [matrixDone, setMatrixDone] = useState(false)

  const [principal, setPrincipal] = useState('student')
  const [act, setAct] = useState<AccessAction>('read')
  const [simResult, setSimResult] = useState<string | null>(null)

  const [lpPicked, setLpPicked] = useState<string[]>([])
  const [lpChecked, setLpChecked] = useState(false)
  const [lpDone, setLpDone] = useState(false)

  // Compute per-resource overprivilege status
  const resourceStatus = MATRIX_RESOURCES.map((res) => {
    const overForRes = overprivilegedCells(cells, MATRIX_BASELINE).filter((c) => c.resource === res)
    const missingForRes = missingCells(cells, MATRIX_BASELINE).filter((c) => c.resource === res)
    return { res, over: overForRes.length, missing: missingForRes.length, clean: overForRes.length === 0 && missingForRes.length === 0 }
  })

  const toggle = (role: string, act: AccessAction, res: string) => {
    setChecked(false)
    setCells((c) =>
      c.map((x) =>
        x.role === role && x.action === act && x.resource === res
          ? { ...x, allowed: !x.allowed }
          : x,
      ),
    )
  }

  const checkMatrix = () => {
    const ov = overprivilegedCells(cells, MATRIX_BASELINE)
    const mi = missingCells(cells, MATRIX_BASELINE)
    setOver(ov.length)
    setMissing(mi.length)
    setChecked(true)
    if (ov.length === 0 && mi.length === 0) {
      setMatrixDone(true)
      dispatch({ type: 'ADD_ACCESS', ok: true })
    }
  }

  const runSim = () => {
    const d = can(cells.filter((c) => c.allowed), { user: 'u', roles: [principal] }, act, resource)
    setSimResult(d.allowed ? t('c4.authz.simAllow') : t('c4.authz.simDeny'))
    dispatch({ type: 'ADD_ACCESS', ok: d.allowed })
  }

  const toggleLp = (id: string) => {
    setLpPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]))
    setLpChecked(false)
  }

  const checkLp = () => {
    setLpChecked(true)
    const correct = LEAST_PRIV_REQUIRED.every((r) => lpPicked.includes(r)) && lpPicked.length === LEAST_PRIV_REQUIRED.length
    if (correct) {
      setLpDone(true)
      dispatch({ type: 'ADD_ACCESS', ok: true })
    }
  }

  const allDone = matrixDone && lpDone
  const showCont = allDone && !isDone

  return (
    <LabFrame kicker={lab.kicker} title={lab.title} guidance={lab.guidance} completed={isDone}>
      <div className="stack-5">
        <Callout label={t('c4.authz.question')}>
          <p className="muted">{t('c4.authz.lead')}</p>
        </Callout>

        {/* ---- Permission matrix ---- */}
        <Callout label={t('c4.authz.matrixTitle')}>
          <div className="stack-2">
            <p className="muted">This lab has two tasks: <strong>1.</strong> Fix the permission matrix below (remove overprivileged cells), <strong>2.</strong> Pick the minimal permissions for a lecturer upload task. Both must be done to continue.</p>
            <p className="muted" style={{ fontSize: 12 }}>Click cells to toggle permissions. Check each resource using the dropdown. Click "Check" when done.</p>
            <div className="row" style={{ gap: 4, flexWrap: 'wrap' }}>
              {resourceStatus.map((s) => (
                <span key={s.res} className={`tag ${s.clean ? 'tag--accent' : ''}`} style={{ fontSize: 10, cursor: 'pointer' }} onClick={() => setResource(s.res)}>
                  {t(`c4.access.matrixResource.${s.res}`)} {s.clean ? '✓' : ''}
                </span>
              ))}
            </div>
            <label className="field">
              <span className="text-label muted">{t('c4.authz.resourceLabel')}</span>
              <select className="input" value={resource} onChange={(e) => setResource(e.target.value)} style={{ maxWidth: 200 }}>
                {MATRIX_RESOURCES.map((r) => (
                  <option key={r} value={r}>{t(`c4.access.matrixResource.${r}`)}</option>
                ))}
              </select>
            </label>
            <div className="c4-matrix">
              <div className="c4-matrix__row" style={{ gridTemplateColumns: `80px repeat(${MATRIX_ACTIONS.length}, 1fr)` }}>
                <div className="c4-matrix__label" />
                {MATRIX_ACTIONS.map((a) => (
                  <div key={a} className="c4-matrix__label">{t(`c4.action.${a}`)}</div>
                ))}
              </div>
              {MATRIX_ROLES.map((role) => (
                <div key={role} className="c4-matrix__row" style={{ gridTemplateColumns: `80px repeat(${MATRIX_ACTIONS.length}, 1fr)` }}>
                  <div className="c4-matrix__label">{t(`c4.access.role.${role}`)}</div>
                  {MATRIX_ACTIONS.map((a) => {
                    const cell = cells.find((c) => c.role === role && c.action === a && c.resource === resource)
                    const on = cell?.allowed ?? false
                    return (
                      <button
                        key={a}
                        type="button"
                        className={`c4-matrix__cell${on ? ' is-on' : ''}`}
                        onClick={() => toggle(role, a, resource)}
                        aria-pressed={on}
                      >
                        {on ? '✓' : ', '}
                      </button>
                    )
                  })}
                </div>
              ))}
            </div>
            <p className="muted">{t('c4.authz.matrixHelp')}</p>
            <div className="row">
              <Button size="sm" onClick={checkMatrix}>{t('c4.authz.checkFix')}</Button>
            </div>
            {checked ? (
              <div className="row">
                <span className="text-label muted">{t('c4.authz.overprivLabel')}: {over}</span>
                <span className="text-label muted">{t('c4.authz.missingLabel')}: {missing}</span>
              </div>
            ) : null}
            {matrixDone ? <Status tone="accent" icon="check">{t('c4.authz.fixPerf')}</Status> : null}
          </div>
        </Callout>

        {/* ---- Simulator ---- */}
        <div className="c2-panel">
          <span className="text-label">{t('c4.authz.simulatorTitle')}</span>
          <div className="row" style={{ gap: 'var(--space-2)', flexWrap: 'wrap' }}>
            <label className="field">
              <span className="muted">{t('c4.authz.principalLabel')}</span>
              <select className="input" value={principal} onChange={(e) => setPrincipal(e.target.value)}>
                {MATRIX_ROLES.map((r) => (
                  <option key={r} value={r}>{t(`c4.access.role.${r}`)}</option>
                ))}
              </select>
            </label>
            <label className="field">
              <span className="muted">{t('c4.authz.actionLabel')}</span>
              <select className="input" value={act} onChange={(e) => setAct(e.target.value as AccessAction)}>
                {MATRIX_ACTIONS.map((a) => (
                  <option key={a} value={a}>{t(`c4.action.${a}`)}</option>
                ))}
              </select>
            </label>
            <Button size="sm" onClick={runSim}>
              <Play size={14} strokeWidth={1.75} aria-hidden />
              {t('c4.authz.checkFix')}
            </Button>
          </div>
          {simResult ? (
            <Status tone={simResult === t('c4.authz.simAllow') ? 'accent' : 'muted'} icon={simResult === t('c4.authz.simAllow') ? 'check' : 'info'}>
              {simResult}
            </Status>
          ) : null}
        </div>

        {/* ---- Least privilege ---- */}
        <div className="c4-divider" />
        <Callout label={t('c4.authz.leastTitle')}>
          <p className="muted">{t('c4.authz.leastLead')}</p>
        </Callout>
        <div className="stack-2">
          <span className="text-label">{t('c4.authz.leastPrompt')}</span>
          <p className="muted" style={{ fontSize: 12 }}>To upload course material, a lecturer needs to <strong>Read, Create, and Modify</strong> the course material. Select exactly those three.</p>
          <div className="c4-pool">
            {LEAST_PRIV_OPTIONS.map((o) => (
              <button
                key={o.id}
                type="button"
                className={`c4-pool__item${lpPicked.includes(o.id) ? ' is-taken' : ''}`}
                onClick={() => toggleLp(o.id)}
                aria-pressed={lpPicked.includes(o.id)}
              >
                {t(`c4.action.${o.action}`)} {t(`c4.access.matrixResource.${o.resource}`)}
              </button>
            ))}
          </div>
          <div className="row">
            <Button size="sm" onClick={checkLp}>{t('c4.authz.leastCheck')}</Button>
          </div>
          {lpChecked ? (
            <Status tone={lpDone ? 'accent' : 'neutral'} icon={lpDone ? 'check' : 'info'}>
              {lpDone ? t('c4.authz.leastCorrect') : t('c4.authz.leastWrong')}
            </Status>
          ) : null}
          <span className="muted">{t('c4.authz.leastGrade', { correct: lpPicked.filter((id) => LEAST_PRIV_REQUIRED.includes(id)).length, total: LEAST_PRIV_REQUIRED.length })}</span>
        </div>

        {showCont ? (
          <div className="row">
            <Button onClick={onComplete}>
              {t('c4.common.continue')}
              <ArrowRight size={16} strokeWidth={1.75} aria-hidden />
            </Button>
          </div>
        ) : null}
      </div>
    </LabFrame>
  )
}
import { useState } from 'react'
import { ArrowRight, Play } from 'lucide-react'
import { LabFrame, Callout } from '../components/LabFrame'
import { Button } from '../../../design-system/Button'
import { Status } from '../../../design-system/Status'
import { useClass4Copy } from '../copy'
import { useI18n } from '../../../i18n'
import { can, type AccessAction } from '../logic/access'
import { effectivePerms, rbacDecision, creepStats, cleanupMatches } from '../logic/rbac'
import { blp, biba } from '../logic/models'
import type { BlLevel, BibaLevel, ModelAction } from '../logic/models'
import {
  RBAC_USERS, RBAC_ROLES, RBAC_RESOURCES, ALICE_PERMS, ALICE_REQUIRED,
  MODEL_ROWS, BL_SET, BIBA_SET,
} from '../data'
import type { Lab4Action, Lab4State } from '../types'

const PHASES = ['policy', 'rbac', 'creep', 'models', 'blp', 'biba'] as const
type Phase = (typeof PHASES)[number]

interface Props {
  num: number
  isDone: boolean
  state: Lab4State
  dispatch: (a: Lab4Action) => void
  onComplete: () => void
}

export function AccessLab({ num, isDone, dispatch, onComplete }: Props) {
  const { t } = useI18n()
  const { labs } = useClass4Copy()
  const lab = labs[num - 1]
  const [phase, setPhase] = useState<Phase>('policy')

  const [done, setDone] = useState<Record<Phase, boolean>>({
    policy: false, rbac: false, creep: false, models: false, blp: false, biba: false,
  })

  const markPhase = (p: Phase) => {
    const next = { ...done, [p]: true }
    setDone(next)
    dispatch({ type: 'ADD_ACCESS', ok: true })
  }

  const allPhasesDone = Object.values(done).every(Boolean)
  const showCont = allPhasesDone && !isDone

  return (
    <LabFrame kicker={lab.kicker} title={lab.title} guidance={lab.guidance} completed={isDone}>
      <div className="stack-5">
        <Callout label={t('c4.access.question')}>
          <p className="muted">{t('c4.access.policyLead')}</p>
        </Callout>

        <div className="c4-modes" role="tablist" aria-label="Access phases">
          {PHASES.map((p) => (
            <button key={p} type="button" role="tab" aria-selected={phase === p} className={`c4-modes__btn${phase === p ? ' is-active' : ''}`} onClick={() => setPhase(p)}>
              {p}{done[p] ? ' ✓' : ''}
            </button>
          ))}
        </div>

        {phase === 'policy' && <PolicyPhase t={t} onDone={() => markPhase('policy')} />}
        {phase === 'rbac' && <RbacPhase t={t} onDone={() => markPhase('rbac')} />}
        {phase === 'creep' && <CreepPhase t={t} onDone={() => markPhase('creep')} />}
        {phase === 'models' && <ModelsPhase t={t} onDone={() => markPhase('models')} />}
        {phase === 'blp' && <BlpPhase t={t} onDone={() => markPhase('blp')} />}
        {phase === 'biba' && <BibaPhase t={t} onDone={() => markPhase('biba')} />}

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

function PolicyPhase({ t, onDone }: { t: (k: string, v?: Record<string, string | number>) => string; onDone: () => void }) {
  const [rules, setRules] = useState<{ role: string; action: string; resource: string }[]>([])
  const [action, setAction] = useState('read')
  const [resource, setResource] = useState('data.pdf')
  const [result, setResult] = useState<string | null>(null)
  const [clicked, setClicked] = useState(false)

  const addRule = () => {
    setRules((r) => [...r, { role: 'researcher', action, resource }])
  }

  const test = () => {
    setClicked(true)
    const d = can(rules.map((r) => ({ role: r.role, action: r.action as AccessAction, resource: r.resource })), { user: 'u', roles: ['researcher'] }, action as AccessAction, resource)
    setResult(d.allowed ? t('c4.authz.simAllow') : t('c4.access.denyLogic'))
    if (d.allowed) onDone()
  }

  return (
    <div className="c2-panel">
      <span className="text-label">{t('c4.access.policyTitle')}</span>
      <div className="row" style={{ gap: 'var(--space-2)', flexWrap: 'wrap' }}>
        <select className="input" value={action} onChange={(e) => setAction(e.target.value)}>
          {(['read', 'write'] as const).map((a) => (<option key={a} value={a}>{a}</option>))}
        </select>
        <select className="input" value={resource} onChange={(e) => setResource(e.target.value)}>
          <option value="data.pdf">data.pdf</option>
        </select>
        <Button size="sm" onClick={addRule}>+ {t('c4.access.ruleLabel')}</Button>
        <Button size="sm" onClick={test}><Play size={14} strokeWidth={1.75} aria-hidden /> {t('c4.access.probeRun')}</Button>
      </div>
      {rules.length > 0 ? (
        <div className="stack-2">
          {rules.map((r, i) => (
            <span key={i} className="text-label">{r.role} · {r.action} · {r.resource}</span>
          ))}
        </div>
      ) : null}
      {clicked && result ? (
        <Status tone={result === t('c4.authz.simAllow') ? 'accent' : 'muted'} icon={result === t('c4.authz.simAllow') ? 'check' : 'off'}>
          {result}
        </Status>
      ) : null}
    </div>
  )
}

function RbacPhase({ t, onDone }: { t: (k: string, v?: Record<string, string | number>) => string; onDone: () => void }) {
  const [assign, setAssign] = useState<Record<string, string[]>>({
    alice: ['intern'], bob: ['developer'], charlie: ['support'], diana: ['manager'],
  })
  const [selUser, setSelUser] = useState('alice')
  const [selRole, setSelRole] = useState('intern')
  const [probeUser, setProbeUser] = useState('alice')
  const [probeAction, setProbeAction] = useState<AccessAction>('read')
  const [probeRes, setProbeRes] = useState('source-code')
  const [probeResult, setProbeResult] = useState<string | null>(null)
  const [clicked, setClicked] = useState(false)

  const doAssign = () => {
    setAssign((a) => {
      const roles = a[selUser] || []
      if (roles.includes(selRole)) return a
      return { ...a, [selUser]: [...roles, selRole] }
    })
  }

  const doRemove = () => {
    setAssign((a) => {
      const roles = a[selUser] || []
      return { ...a, [selUser]: roles.filter((r) => r !== selRole) }
    })
  }

  const probe = () => {
    setClicked(true)
    const roles = assign[probeUser] || []
    const d = rbacDecision(RBAC_ROLES, { user: probeUser, roles }, probeAction, probeRes)
    setProbeResult(d.allowed ? t('c4.authz.simAllow') : t('c4.access.denyLogic'))
    if (d.allowed) onDone()
  }

  const perms = effectivePerms(RBAC_ROLES, assign[probeUser] || [])

  return (
    <div className="c2-panel">
      <span className="text-label">{t('c4.access.rbacTitle')}</span>
      <p className="muted">{t('c4.access.rbacLead')}</p>
      <div className="row" style={{ gap: 'var(--space-2)', flexWrap: 'wrap' }}>
        <select className="input" value={selUser} onChange={(e) => setSelUser(e.target.value)}>
          {[...RBAC_USERS].map((u) => (<option key={u} value={u}>{u}</option>))}
        </select>
        <select className="input" value={selRole} onChange={(e) => setSelRole(e.target.value)}>
          {RBAC_ROLES.map((r) => (<option key={r.name} value={r.name}>{r.name}</option>))}
        </select>
        <Button size="sm" onClick={doAssign}>{t('c4.access.assignBtn')}</Button>
        <Button size="sm" variant="secondary" onClick={doRemove}>{t('c4.access.removeBtn')}</Button>
      </div>
      <div className="stack-2">
        {[...RBAC_USERS].map((u) => (
          <span key={u} className="text-label">{u}: {(assign[u] || []).join(', ') || '\u2014'}</span>
        ))}
      </div>
      <div className="c4-divider" />
      <span className="text-label">{t('c4.access.probeTitle')}</span>
      <div className="row" style={{ gap: 'var(--space-2)', flexWrap: 'wrap' }}>
        <select className="input" value={probeUser} onChange={(e) => setProbeUser(e.target.value)}>
          {[...RBAC_USERS].map((u) => (<option key={u} value={u}>{u}</option>))}
        </select>
        <select className="input" value={probeAction} onChange={(e) => setProbeAction(e.target.value as AccessAction)}>
          {(['read','modify','delete','administer'] as const).map((a) => (<option key={a} value={a}>{a}</option>))}
        </select>
        <select className="input" value={probeRes} onChange={(e) => setProbeRes(e.target.value)}>
          {[...RBAC_RESOURCES].map((r) => (<option key={r} value={r}>{t('c4.access.resource.' + r)}</option>))}
        </select>
        <Button size="sm" onClick={probe}><Play size={14} strokeWidth={1.75} aria-hidden /> {t('c4.access.probeRun')}</Button>
      </div>
      {clicked && probeResult ? (
        <Status tone={probeResult === t('c4.authz.simAllow') ? 'accent' : 'muted'} icon={probeResult === t('c4.authz.simAllow') ? 'check' : 'off'}>
          {probeResult}
        </Status>
      ) : null}
      {perms.length > 0 ? (
        <div>
          <span className="text-label muted">{t('c4.access.effectiveLabel')}</span>
          <div className="c4-pool">
            {perms.map((p, i) => (
              <span key={i} className="c4-pool__item is-taken">{p.action} {p.resource}</span>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  )
}

function CreepPhase({ t, onDone }: { t: (k: string, v?: Record<string, string | number>) => string; onDone: () => void }) {
  const [kept, setKept] = useState<string[]>(ALICE_PERMS.filter((p) => p.required).map((p) => p.id))
  const [checked, setChecked] = useState(false)
  const [correct, setCorrect] = useState(false)

  const toggle = (id: string) => {
    setKept((k) => (k.includes(id) ? k.filter((x) => x !== id) : [...k, id]))
    setChecked(false)
  }

  const check = () => {
    setChecked(true)
    if (cleanupMatches(kept, ALICE_REQUIRED)) {
      setCorrect(true)
      onDone()
    }
  }

  const stats = creepStats(ALICE_PERMS.map((p) => p.id), ALICE_REQUIRED)

  return (
    <div className="c2-panel">
      <span className="text-label">{t('c4.access.creepTitle')}</span>
      <p className="muted">{t('c4.access.creepLead', { accum: stats.accumulated, req: stats.requiredCount })}</p>
      <p className="muted">{t('c4.access.creepTask', { req: stats.requiredCount })}</p>

      <div className="row">
        <span className="text-label muted">{t('c4.access.creepKept')}: {kept.length}</span>
        <span className="text-label muted">{t('c4.access.creepTarget')}: {stats.requiredCount}</span>
        <Button size="sm" onClick={check}>{t('c4.access.creepCheck')}</Button>
      </div>

      <div className="c4-creep">
        {ALICE_PERMS.map((p) => {
          const isKept = kept.includes(p.id)
          return (
            <button
              key={p.id}
              type="button"
              className={`c4-creep__item${isKept ? ' is-kept' : ' is-dropped'}`}
              onClick={() => { if (!correct) toggle(p.id) }}
              disabled={correct}
            >
              <span>{t('c4.action.' + p.action)} {t('c4.access.resource.' + p.resource)}</span>
              {p.required ? <span className="text-label muted">{' req'}</span> : null}
            </button>
          )
        })}
      </div>

      {checked ? (
        <Status tone={correct ? 'accent' : 'neutral'} icon={correct ? 'check' : 'info'}>
          {correct ? t('c4.access.creepCorrect') : t('c4.access.creepWrong')}
        </Status>
      ) : null}
    </div>
  )
}

function ModelsPhase({ t, onDone }: { t: (k: string, v?: Record<string, string | number>) => string; onDone: () => void }) {
  const [clicked, setClicked] = useState(false)
  const rowLabels: Record<string, string> = {
    owner: t('c4.access.models.dac.basis'),
    policy: t('c4.access.models.mac.basis'),
    role: t('c4.access.models.rbac.basis'),
  }

  return (
    <div className="c2-panel">
      <span className="text-label">{t('c4.access.modelsTitle')}</span>
      <p className="muted">{t('c4.access.modelsLead')}</p>
      <div className="stack-2">
        {MODEL_ROWS.map((r) => (
          <div key={r.id} className="c3-checks__row">
            <span className="c3-checks__id">{t('c4.access.models.' + r.id + '.title')}</span>
            <span className="c3-checks__mark">{r.allowed ? '✓' : '✗'}</span>
            <span className="text-label">{r.allowed ? (rowLabels[r.basis as keyof typeof rowLabels] || r.basis) : '\u2014'}</span>
          </div>
        ))}
      </div>
      {!clicked ? (
        <div className="row">
          <Button size="sm" onClick={() => { setClicked(true); onDone() }}>{t('c4.common.check')}</Button>
        </div>
      ) : null}
    </div>
  )
}

function BlpPhase({ t, onDone }: { t: (k: string, v?: Record<string, string | number>) => string; onDone: () => void }) {
  const [sub, setSub] = useState<BlLevel>('confidential')
  const [obj, setObj] = useState<BlLevel>('secret')
  const [act, setAct] = useState<ModelAction>('read')
  const [result, setResult] = useState<string | null>(null)
  const [done, setDoneLocal] = useState(false)

  const run = () => {
    const d = blp(sub, obj, act)
    setResult(d.allowed ? t('c4.access.blpAllowed') : t('c4.access.blpDenied', { reason: t('c4.access.blpReason.' + d.reason) }))
    if (!done) { setDoneLocal(true); onDone() }
  }

  return (
    <div className="c2-panel">
      <span className="text-label">{t('c4.access.blpTitle')}</span>
      <p className="text-label muted">{t('c4.access.blpRule')}</p>
      <p className="muted">{t('c4.access.blpLead')}</p>
      <div className="row" style={{ gap: 'var(--space-2)', flexWrap: 'wrap' }}>
        <label className="field">
          <span className="muted">{t('c4.access.blpSubject')}</span>
          <select className="input" value={sub} onChange={(e) => setSub(e.target.value as BlLevel)}>
            {[...BL_SET].reverse().map((l) => (<option key={l} value={l}>{t('c4.access.level.' + l)}</option>))}
          </select>
        </label>
        <label className="field">
          <span className="muted">{t('c4.access.blpObject')}</span>
          <select className="input" value={obj} onChange={(e) => setObj(e.target.value as BlLevel)}>
            {BL_SET.map((l) => (<option key={l} value={l}>{t('c4.access.level.' + l)}</option>))}
          </select>
        </label>
        <label className="field">
          <span className="muted">{t('c4.access.blpAction')}</span>
          <select className="input" value={act} onChange={(e) => setAct(e.target.value as ModelAction)}>
            <option value="read">read</option>
            <option value="write">write</option>
          </select>
        </label>
        <Button size="sm" onClick={run}><Play size={14} strokeWidth={1.75} aria-hidden /> {t('c4.access.probeRun')}</Button>
      </div>
      <div className="c4-level">
        <span className="c4-level__badge">{t('c4.access.level.' + sub)}</span>
        {result ? (
          <Status tone={result === t('c4.access.blpAllowed') ? 'accent' : 'blocked'} icon={result === t('c4.access.blpAllowed') ? 'check' : 'off'}>
            {result}
          </Status>
        ) : null}
        <span className="c4-level__badge">{t('c4.access.level.' + obj)}</span>
      </div>
    </div>
  )
}

function BibaPhase({ t, onDone }: { t: (k: string, v?: Record<string, string | number>) => string; onDone: () => void }) {
  const [sub, setSub] = useState<BibaLevel>('untrusted')
  const [obj, setObj] = useState<BibaLevel>('trusted')
  const [act, setAct] = useState<ModelAction>('write')
  const [result, setResult] = useState<string | null>(null)
  const [done, setDoneLocal] = useState(false)

  const run = () => {
    const d = biba(sub, obj, act)
    setResult(d.allowed ? t('c4.access.bibaAllowed') : t('c4.access.bibaDenied', { reason: t('c4.access.bibaReason.' + d.reason) }))
    if (!done) { setDoneLocal(true); onDone() }
  }

  return (
    <div className="c2-panel">
      <span className="text-label">{t('c4.access.bibaTitle')}</span>
      <p className="text-label muted">{t('c4.access.bibaRule')}</p>
      <p className="muted">{t('c4.access.bibaLead')}</p>
      <div className="row" style={{ gap: 'var(--space-2)', flexWrap: 'wrap' }}>
        <label className="field">
          <span className="muted">{t('c4.access.bibaSubject')}</span>
          <select className="input" value={sub} onChange={(e) => setSub(e.target.value as BibaLevel)}>
            {[...BIBA_SET].map((l) => (<option key={l} value={l}>{t('c4.access.level.' + l)}</option>))}
          </select>
        </label>
        <label className="field">
          <span className="muted">{t('c4.access.bibaObject')}</span>
          <select className="input" value={obj} onChange={(e) => setObj(e.target.value as BibaLevel)}>
            {[...BIBA_SET].map((l) => (<option key={l} value={l}>{t('c4.access.level.' + l)}</option>))}
          </select>
        </label>
        <label className="field">
          <span className="muted">{t('c4.access.bibaAction')}</span>
          <select className="input" value={act} onChange={(e) => setAct(e.target.value as ModelAction)}>
            <option value="read">read</option>
            <option value="write">write</option>
          </select>
        </label>
        <Button size="sm" onClick={run}><Play size={14} strokeWidth={1.75} aria-hidden /> {t('c4.access.probeRun')}</Button>
      </div>
      <div className="c4-level">
        <span className="c4-level__badge">{t('c4.access.level.' + sub)}</span>
        {result ? (
          <Status tone={result === t('c4.access.bibaAllowed') ? 'accent' : 'blocked'} icon={result === t('c4.access.bibaAllowed') ? 'check' : 'off'}>
            {result}
          </Status>
        ) : null}
        <span className="c4-level__badge">{t('c4.access.level.' + obj)}</span>
      </div>
    </div>
  )
}

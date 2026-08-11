import { useState } from 'react'
import { ArrowRight, Shuffle, Zap } from 'lucide-react'
import { LabFrame, Callout } from '../components/LabFrame'
import { Button } from '../../../design-system/Button'
import { Status } from '../../../design-system/Status'
import { useClass4Copy } from '../copy'
import { useI18n } from '../../../i18n'
import { saltRows, pepperCompare, PEPPER, VICTIM_SALT, rainbowRows, managerStats, managerRegenerated, MANAGER_SERVICES_INITIAL, type SaltMode, type SaltedRow, type RainbowRow } from '../logic/salt'
import { SALT_USERS } from '../data'
import type { Lab4Action, Lab4State } from '../types'

interface Props {
  num: number
  isDone: boolean
  state: Lab4State
  dispatch: (a: Lab4Action) => void
  onComplete: () => void
}

export function SaltPepper({ num, isDone, dispatch, onComplete }: Props) {
  const { t } = useI18n()
  const { labs } = useClass4Copy()
  const lab = labs[num - 1]

  const [salty, setSalty] = useState(false)
  const [saltData, setSaltData] = useState<SaltedRow[]>([])
  const [rainbowMode, setRainbowMode] = useState<SaltMode>('none')
  const [rainData, setRainData] = useState<RainbowRow[]>([])
  const [pepper, setPepper] = useState<{ withoutPepper: string; withPepper: string; differs: boolean } | null>(null)
  const [manager, setManager] = useState(MANAGER_SERVICES_INITIAL)
  const [regenerated, setRegenerated] = useState(false)

  const doSalt = async () => {
    const rows = await saltRows(SALT_USERS, salty)
    setSaltData(rows)
  }

  const doRain = async () => {
    const rows = await rainbowRows(rainbowMode, VICTIM_SALT)
    setRainData(rows)
  }

  const doPepper = async () => {
    setPepper(await pepperCompare('secret123', 'a7d4', PEPPER))
  }

  const doManager = () => {
    const next = managerRegenerated(manager)
    setManager(next)
    setRegenerated(true)
    const stats = managerStats(next)
    dispatch({ type: 'SET_MANAGER', unique: stats.unique, reuse: stats.reuse })
  }

  const allDone = saltData.length > 0 && rainData.length > 0 && pepper !== null && regenerated
  const showCont = allDone && !isDone

  return (
    <LabFrame kicker={lab.kicker} title={lab.title} guidance={lab.guidance} completed={isDone}>
      <div className="stack-5">

        {/* ---- Salting ---- */}
        <Callout label={t('c4.salt.saltTitle')}>
          <p className="muted">{t('c4.salt.saltLead')}</p>
        </Callout>
        <div className="stack-2">
          <div className="row">
            <label className="row" style={{ gap: 6, cursor: 'pointer' }}>
              <input type="checkbox" checked={salty} onChange={(e) => setSalty(e.target.checked)} />
              <span className="text-label">{t('c4.salt.saltToggle')}</span>
            </label>
            <Button size="sm" onClick={doSalt}>
              <Zap size={14} strokeWidth={1.75} aria-hidden />
              {t('c4.strength.analyzeBtn')}
            </Button>
          </div>
          {saltData.length > 0 ? (
            <div className="stack-2">
              {saltData.map((s) => (
                <div key={s.user} className="c2-panel">
                  <span className="text-label">{s.user} · {s.password}</span>
                  <code className="text-mono" style={{ fontSize: 11, wordBreak: 'break-all' }}>{s.digest}</code>
                </div>
              ))}
            </div>
          ) : null}
        </div>

        {/* ---- Rainbow ---- */}
        <div className="c4-divider" />
        <Callout label={t('c4.salt.rainbowTitle')}>
          <p className="muted">{t('c4.salt.rainbowLead')}</p>
        </Callout>
        <div className="stack-2">
          <div className="row">
            <div className="c4-pool">
              {(['none', 'single', 'per-user'] as SaltMode[]).map((m) => (
                <button key={m} type="button" className={`c4-pool__item${rainbowMode === m ? ' is-taken' : ''}`} onClick={() => { setRainbowMode(m); setRainData([]) }} aria-pressed={rainbowMode === m}>
                  {t(`c4.salt.rainbow${m === 'none' ? 'None' : m === 'single' ? 'Single' : 'PerUser'}`)}
                </button>
              ))}
            </div>
            <Button size="sm" onClick={doRain}>{t('c4.common.run')}</Button>
          </div>
          {rainData.length > 0 ? (
            <div className="stack-2">
              <table className="c3-crl__table">
                <thead>
                  <tr>
                    <th className="text-label muted">{t('c4.salt.rainbowWord')}</th>
                    <th className="text-label muted">{t('c4.salt.rainbowPre')}</th>
                    <th className="text-label muted">{t('c4.salt.rainbowRow')}</th>
                    <th className="text-label muted">{t('c4.salt.rainbowHit')}</th>
                  </tr>
                </thead>
                <tbody>
                  {rainData.map((r, i) => (
                    <tr key={i}>
                      <td style={{ fontFamily: 'var(--font-mono)', fontSize: 13 }}>{r.word}</td>
                      <td style={{ fontFamily: 'var(--font-mono)', fontSize: 11, maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis' }}>{r.tableValue.slice(0, 12)}…</td>
                      <td style={{ fontFamily: 'var(--font-mono)', fontSize: 11, maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis' }}>{r.storedValue.slice(0, 12)}…</td>
                      <td><Status tone={r.match ? 'blocked' : 'muted'} icon={r.match ? 'alert' : 'off'}>{r.match ? '✓' : '✗'}</Status></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}
        </div>

        {/* ---- Pepper ---- */}
        <div className="c4-divider" />
        <Callout label={t('c4.salt.pepperTitle')}>
          <p className="muted">{t('c4.salt.pepperLead')}</p>
        </Callout>
        <div className="row">
          <Button size="sm" onClick={doPepper}>{t('c4.common.run')}</Button>
        </div>
        {pepper ? (
          <div className="stack-2">
            <div className="c2-panel">
              <span className="text-label">{t('c4.salt.pepperWith')}</span>
              <code className="text-mono" style={{ fontSize: 11, wordBreak: 'break-all' }}>{pepper.withPepper}</code>
            </div>
            <div className="c2-panel">
              <span className="text-label">{t('c4.salt.pepperWithout')}</span>
              <code className="text-mono" style={{ fontSize: 11, wordBreak: 'break-all' }}>{pepper.withoutPepper}</code>
            </div>
            <Status tone="accent" icon="check">{t('c4.salt.pepperDiff')}</Status>
          </div>
        ) : null}

        {/* ---- Manager ---- */}
        <div className="c4-divider" />
        <Callout label={t('c4.salt.managerTitle')}>
          <p className="muted">{t('c4.salt.managerLead')}</p>
        </Callout>
        <div className="stack-2">
          <div className="row">
            <Button size="sm" onClick={doManager}>
              <Shuffle size={14} strokeWidth={1.75} aria-hidden />
              {t('c4.salt.generateBtn')}
            </Button>
          </div>
          <div className="stack-2">
            {manager.map((s) => (
              <div key={s.id} className="c2-panel">
                <span className="text-label">{s.label}</span>
                <code className="text-mono">{s.password}</code>
              </div>
            ))}
          </div>
          {regenerated ? (
            <div className="c4-meta">
              <div className="c4-meta__item">
                <span className="text-label muted">{t('c4.salt.managerUnique')}</span>
                <span className="c4-meta__val">{managerStats(manager).unique}</span>
              </div>
              <div className="c4-meta__item">
                <span className="text-label muted">{t('c4.salt.managerReuse')}</span>
                <span className="c4-meta__val">{managerStats(manager).reuse}</span>
              </div>
            </div>
          ) : null}
          {regenerated ? <p className="muted">{t('c4.salt.managerNote')}</p> : null}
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
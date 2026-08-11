import { useEffect, useReducer, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ChevronLeft, RotateCcw, ScanEye } from 'lucide-react'
import { ProgressIndicator } from '../../design-system/ProgressIndicator'
import { ErrorState } from '../../design-system/State'
import { useStudentProgress } from '../../state/progress'
import { useI18n } from '../../i18n'
import { labReducer, loadLab, saveLab, awardScore } from './state'
import { C7_LABS } from './data'
import { useClass7Copy } from './copy'
import { MissionBriefing } from './labs/MissionBriefing'
import { UnsafeChannel } from './labs/UnsafeChannel'
import { SecureChannel } from './labs/SecureChannel'
import { TlsHandshake } from './labs/TlsHandshake'
import { MitmLab } from './labs/MitmLab'
import { VpnLab } from './labs/VpnLab'
import { SshLab } from './labs/SshLab'
import { PgpLab } from './labs/PgpLab'
import { ProtocolChoice } from './labs/ProtocolChoice'
import { FinalChallenge } from './labs/FinalChallenge'
import { Debrief } from './labs/Debrief'

export function ClassSevenLab() {
  const [state, dispatch] = useReducer(labReducer, undefined, loadLab)
  const navigate = useNavigate()
  const { recordResult } = useStudentProgress()
  const { t } = useI18n()
  const { labs } = useClass7Copy()
  const recorded = useRef(false)

  useEffect(() => { saveLab(state) }, [state])
  useEffect(() => { document.body.classList.toggle('lab-focus', state.isFocus); return () => document.body.classList.remove('lab-focus') }, [state.isFocus])
  useEffect(() => { if (state.complete && !recorded.current) { recorded.current = true; recordResult(7, awardScore(state)) } }, [state.complete, state, recordResult])

  const complete = (milestone?: (typeof C7_LABS)[number]['milestone']) => { dispatch({ type: 'COMPLETE_LAB', step: state.step, milestone: milestone ?? undefined }) }
  const confirmReset = () => { if (window.confirm(t('c7.chrome.resetConfirm'))) { dispatch({ type: 'RESET' }); navigate('/class/7', { replace: true }) } }

  return (
    <div className={`lab${state.isFocus ? ' lab--focus' : ''}`}>
      <div className="lab__chrome"><div className="container c2-chrome">
        <div className="lab__chrome-inner">
          <Link to="/class/7" className="lab__back" aria-label={t('c7.chrome.backLabel')}><ChevronLeft size={16} strokeWidth={1.75} aria-hidden /><span>{t('c7.chrome.backToClass')}</span></Link>
          <div className="lab__meta"><span className="text-label muted">{t('c7.chrome.simTitle')}</span><ProgressIndicator step={state.step} total={C7_LABS.length} label={t('c7.chrome.progressLabel')} /></div>
          <div className="row">
            <button type="button" className="iconbtn" onClick={() => dispatch({ type: 'FOCUS', value: !state.isFocus })} aria-label={state.isFocus ? t('c7.chrome.focusExit') : t('c7.chrome.focusEnter')} aria-pressed={state.isFocus} title={t('c7.chrome.focusTitle')}><ScanEye size={17} strokeWidth={1.5} /></button>
            <button type="button" className="iconbtn" onClick={confirmReset} aria-label={t('c7.chrome.resetLabel')} title={t('c7.chrome.resetTitle')}><RotateCcw size={17} strokeWidth={1.5} /></button>
          </div>
        </div>
        <nav className="c2-rail" aria-label={t('c7.chrome.railLabel')}>{labs.map((lab, i) => { const step = i + 1; const done = state.completed.includes(step); const current = state.step === step; const open = step <= state.unlocked; return (<button key={lab.key} type="button" disabled={!open} onClick={() => dispatch({ type: 'GOTO', step })} aria-current={current ? 'step' : undefined} aria-label={done ? `${step}. ${lab.title}, ${t('c7.common.completed')}` : `${step}. ${lab.title}`} className={['c2-rail__item', done ? 'is-done' : '', current ? 'is-current' : '', open ? '' : 'is-locked'].filter(Boolean).join(' ')} title={open ? lab.title : t('c7.chrome.lockedLab')}><span aria-hidden className="c2-rail__num">{String(step).padStart(2, '0')}</span></button>)})}</nav>
      </div></div>
      <div className="lab__body"><div className="container">{renderStep()}</div></div>
    </div>
  )

  function renderStep() { const step = state.step; const lab = labs[step - 1]; const isDone = state.completed.includes(step)
    switch (lab.key) {
      case 'mission': return <MissionBriefing num={step} onComplete={() => complete(undefined)} />
      case 'unsafe': return <UnsafeChannel num={step} isDone={isDone} state={state} dispatch={dispatch} onComplete={() => complete('unsafe-understood')} />
      case 'secure': return <SecureChannel num={step} isDone={isDone} state={state} dispatch={dispatch} onComplete={() => complete('secure-built')} />
      case 'tls': return <TlsHandshake num={step} isDone={isDone} state={state} dispatch={dispatch} onComplete={() => complete('tls-validated')} />
      case 'mitm': return <MitmLab num={step} isDone={isDone} state={state} dispatch={dispatch} onComplete={() => complete('mitm-blocked')} />
      case 'vpn': return <VpnLab num={step} isDone={isDone} state={state} dispatch={dispatch} onComplete={() => complete('vpn-understood')} />
      case 'ssh': return <SshLab num={step} isDone={isDone} state={state} dispatch={dispatch} onComplete={() => complete('ssh-verified')} />
      case 'pgp': return <PgpLab num={step} isDone={isDone} state={state} dispatch={dispatch} onComplete={() => complete('pgp-understood')} />
      case 'protocol': return <ProtocolChoice num={step} isDone={isDone} state={state} dispatch={dispatch} onComplete={() => complete('protocol-matched')} />
      case 'challenge': return <FinalChallenge num={step} isDone={isDone} state={state} dispatch={dispatch} onComplete={() => complete('challenge-complete')} />
      case 'debrief': return <Debrief num={step} isDone={isDone} state={state} dispatch={dispatch} onComplete={() => complete('investigation-complete')} onExit={() => navigate('/classes')} />
      default: return <ErrorState title={t('c7.chrome.errUnknownTitle')} body={t('c7.chrome.errUnknownBody')} onRetry={() => navigate('/class/7')} />
    }
  }
}

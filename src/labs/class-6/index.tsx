import { useEffect, useReducer, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ChevronLeft, RotateCcw, ScanEye } from 'lucide-react'
import { ProgressIndicator } from '../../design-system/ProgressIndicator'
import { ErrorState } from '../../design-system/State'
import { useStudentProgress } from '../../state/progress'
import { useI18n } from '../../i18n'
import { labReducer, loadLab, saveLab, awardScore } from './state'
import { C6_LABS } from './data'
import { useClass6Copy } from './copy'
import { MissionBriefing } from './labs/MissionBriefing'
import { NetworkMap } from './labs/NetworkMap'
import { PacketInspector } from './labs/PacketInspector'
import { FirewallRules } from './labs/FirewallRules'
import { RuleOrder } from './labs/RuleOrder'
import { StatefulFirewall } from './labs/StatefulFirewall'
import { DmzBuilder } from './labs/DmzBuilder'
import { IdsLab } from './labs/IdsLab'
import { IncidentInvestigation } from './labs/IncidentInvestigation'
import { FinalChallenge } from './labs/FinalChallenge'
import { Debrief } from './labs/Debrief'

export function ClassSixLab() {
  const [state, dispatch] = useReducer(labReducer, undefined, loadLab)
  const navigate = useNavigate()
  const { recordResult } = useStudentProgress()
  const { t } = useI18n()
  const { labs } = useClass6Copy()
  const recorded = useRef(false)

  useEffect(() => { saveLab(state) }, [state])
  useEffect(() => { document.body.classList.toggle('lab-focus', state.isFocus); return () => document.body.classList.remove('lab-focus') }, [state.isFocus])
  useEffect(() => { if (state.complete && !recorded.current) { recorded.current = true; recordResult(6, awardScore(state)) } }, [state.complete, state, recordResult])

  const complete = (milestone?: (typeof C6_LABS)[number]['milestone']) => { dispatch({ type: 'COMPLETE_LAB', step: state.step, milestone: milestone ?? undefined }) }
  const confirmReset = () => { if (window.confirm(t('c6.chrome.resetConfirm'))) { dispatch({ type: 'RESET' }); navigate('/class/6', { replace: true }) } }

  return (
    <div className={`lab${state.isFocus ? ' lab--focus' : ''}`}>
      <div className="lab__chrome"><div className="container c2-chrome">
        <div className="lab__chrome-inner">
          <Link to="/class/6" className="lab__back" aria-label={t('c6.chrome.backLabel')}><ChevronLeft size={16} strokeWidth={1.75} aria-hidden /><span>{t('c6.chrome.backToClass')}</span></Link>
          <div className="lab__meta"><span className="text-label muted">{t('c6.chrome.simTitle')}</span><ProgressIndicator step={state.step} total={C6_LABS.length} label={t('c6.chrome.progressLabel')} /></div>
          <div className="row">
            <button type="button" className="iconbtn" onClick={() => dispatch({ type: 'FOCUS', value: !state.isFocus })} aria-label={state.isFocus ? t('c6.chrome.focusExit') : t('c6.chrome.focusEnter')} aria-pressed={state.isFocus} title={t('c6.chrome.focusTitle')}><ScanEye size={17} strokeWidth={1.5} /></button>
            <button type="button" className="iconbtn" onClick={confirmReset} aria-label={t('c6.chrome.resetLabel')} title={t('c6.chrome.resetTitle')}><RotateCcw size={17} strokeWidth={1.5} /></button>
          </div>
        </div>
        <nav className="c2-rail" aria-label={t('c6.chrome.railLabel')}>{labs.map((lab, i) => { const step = i + 1; const done = state.completed.includes(step); const current = state.step === step; const open = step <= state.unlocked; return (<button key={lab.key} type="button" disabled={!open} onClick={() => dispatch({ type: 'GOTO', step })} aria-current={current ? 'step' : undefined} aria-label={done ? `${step}. ${lab.title}, ${t('c6.common.completed')}` : `${step}. ${lab.title}`} className={['c2-rail__item', done ? 'is-done' : '', current ? 'is-current' : '', open ? '' : 'is-locked'].filter(Boolean).join(' ')} title={open ? lab.title : t('c6.chrome.lockedLab')}><span aria-hidden className="c2-rail__num">{String(step).padStart(2, '0')}</span></button>)})}</nav>
      </div></div>
      <div className="lab__body"><div className="container">{renderStep()}</div></div>
    </div>
  )

  function renderStep() { const step = state.step; const lab = labs[step - 1]; const isDone = state.completed.includes(step)
    switch (lab.key) {
      case 'mission': return <MissionBriefing num={step} onComplete={() => complete(undefined)} />
      case 'network': return <NetworkMap num={step} isDone={isDone} state={state} dispatch={dispatch} onComplete={() => complete('packets-understood')} />
      case 'packets': return <PacketInspector num={step} isDone={isDone} state={state} dispatch={dispatch} onComplete={() => complete('packets-understood')} />
      case 'rules': return <FirewallRules num={step} isDone={isDone} state={state} dispatch={dispatch} onComplete={() => complete('rules-configured')} />
      case 'ordering': return <RuleOrder num={step} isDone={isDone} state={state} dispatch={dispatch} onComplete={() => complete('ordering-mastered')} />
      case 'stateful': return <StatefulFirewall num={step} isDone={isDone} state={state} dispatch={dispatch} onComplete={() => complete('stateful-understood')} />
      case 'dmz': return <DmzBuilder num={step} isDone={isDone} state={state} dispatch={dispatch} onComplete={() => complete('dmz-designed')} />
      case 'ids': return <IdsLab num={step} isDone={isDone} state={state} dispatch={dispatch} onComplete={() => complete('ids-understood')} />
      case 'investigate': return <IncidentInvestigation num={step} isDone={isDone} state={state} dispatch={dispatch} onComplete={() => complete('incident-analyzed')} />
      case 'challenge': return <FinalChallenge num={step} isDone={isDone} state={state} dispatch={dispatch} onComplete={() => complete('challenge-passed')} />
      case 'debrief': return <Debrief num={step} isDone={isDone} state={state} dispatch={dispatch} onComplete={() => complete('investigation-complete')} onExit={() => navigate('/classes')} />
      default: return <ErrorState title={t('c6.chrome.errUnknownTitle')} body={t('c6.chrome.errUnknownBody')} onRetry={() => navigate('/class/6')} />
    }
  }
}
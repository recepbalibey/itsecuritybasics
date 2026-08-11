import { useEffect, useReducer, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ChevronLeft, RotateCcw, ScanEye } from 'lucide-react'
import { ProgressIndicator } from '../../design-system/ProgressIndicator'
import { ErrorState } from '../../design-system/State'
import { useStudentProgress } from '../../state/progress'
import { useI18n } from '../../i18n'
import { labReducer, loadLab, saveLab, awardScore } from './state'
import { C8_LABS } from './data'
import { useClass8Copy } from './copy'
import { CareerRadar } from './labs/CareerRadar'
import { RoleExplorer } from './labs/RoleExplorer'
import { WorkdayTimeline } from './labs/WorkdayTimeline'
import { SkillMatrix } from './labs/SkillMatrix'
import { RoleChallenges } from './labs/RoleChallenges'
import { CareerPaths } from './labs/CareerPaths'
import { CertificationMap } from './labs/CertificationMap'
import { CareerFit } from './labs/CareerFit'
import { CareerResult } from './labs/CareerResult'

export function ClassEightLab() {
  const [state, dispatch] = useReducer(labReducer, undefined, loadLab)
  const navigate = useNavigate()
  const { recordResult } = useStudentProgress()
  const { t } = useI18n()
  const { labs } = useClass8Copy()
  const recorded = useRef(false)
  useEffect(() => { saveLab(state) }, [state])
  useEffect(() => { document.body.classList.toggle('lab-focus', state.isFocus); return () => document.body.classList.remove('lab-focus') }, [state.isFocus])
  useEffect(() => { if (state.complete && !recorded.current) { recorded.current = true; recordResult(8, awardScore(state)) } }, [state.complete, state, recordResult])
  const complete = (milestone?: (typeof C8_LABS)[number]['milestone']) => { dispatch({ type: 'COMPLETE_LAB', step: state.step, milestone: milestone ?? undefined }) }
  const confirmReset = () => { if (window.confirm(t('c8.chrome.resetConfirm'))) { dispatch({ type: 'RESET' }); navigate('/class/8', { replace: true }) } }

  return (
    <div className={`lab${state.isFocus ? ' lab--focus' : ''}`}>
      <div className="lab__chrome"><div className="container c2-chrome">
        <div className="lab__chrome-inner">
          <Link to="/class/8" className="lab__back"><ChevronLeft size={16} strokeWidth={1.75} /><span>{t('c8.chrome.backToClass')}</span></Link>
          <div className="lab__meta"><span className="text-label muted">{t('c8.chrome.simTitle')}</span><ProgressIndicator step={state.step} total={C8_LABS.length} label={t('c8.chrome.progressLabel')} /></div>
          <div className="row"><button type="button" className="iconbtn" onClick={() => dispatch({ type: 'FOCUS', value: !state.isFocus })}><ScanEye size={17} strokeWidth={1.5} /></button><button type="button" className="iconbtn" onClick={confirmReset}><RotateCcw size={17} strokeWidth={1.5} /></button></div>
        </div>
        <nav className="c2-rail">{labs.map((lab, i) => { const step = i + 1; const done = state.completed.includes(step); const current = state.step === step; const open = step <= state.unlocked; return (<button key={lab.key} type="button" disabled={!open} onClick={() => dispatch({ type: 'GOTO', step })} aria-current={current ? 'step' : undefined} className={['c2-rail__item', done ? 'is-done' : '', current ? 'is-current' : '', open ? '' : 'is-locked'].filter(Boolean).join(' ')}><span className="c2-rail__num">{String(step).padStart(2, '0')}</span></button>)})}</nav>
      </div></div>
      <div className="lab__body"><div className="container">{renderStep()}</div></div>
    </div>
  )

  function renderStep() { const step = state.step; const lab = labs[step - 1]; const isDone = state.completed.includes(step)
    switch (lab.key) {
      case 'radar': return <CareerRadar num={step} state={state} dispatch={dispatch} onComplete={() => complete('radar-explored')} />
      case 'explore': return <RoleExplorer num={step} isDone={isDone} state={state} dispatch={dispatch} onComplete={() => complete('roles-explored')} />
      case 'workday': return <WorkdayTimeline num={step} isDone={isDone} onComplete={() => complete('workday-understood')} />
      case 'skills': return <SkillMatrix num={step} isDone={isDone} onComplete={() => complete('skills-mapped')} />
      case 'challenges': return <RoleChallenges num={step} isDone={isDone} state={state} dispatch={dispatch} onComplete={() => complete('challenges-solved')} />
      case 'paths': return <CareerPaths num={step} isDone={isDone} onComplete={() => complete('paths-understood')} />
      case 'certs': return <CertificationMap num={step} isDone={isDone} onComplete={() => complete('certs-reviewed')} />
      case 'fit': return <CareerFit num={step} isDone={isDone} state={state} dispatch={dispatch} onComplete={() => complete('fit-assessed')} />
      case 'result': return <CareerResult num={step} isDone={isDone} state={state} dispatch={dispatch} onComplete={() => complete('career-complete')} onExit={() => navigate('/classes')} />
      default: return <ErrorState title={t('c8.chrome.errUnknownTitle')} body={t('c8.chrome.errUnknownBody')} />
    }
  }
}

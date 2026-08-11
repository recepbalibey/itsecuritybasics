import { useEffect, useReducer, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ChevronLeft, RotateCcw, ScanEye } from 'lucide-react'
import { ProgressIndicator } from '../../design-system/ProgressIndicator'
import { ErrorState } from '../../design-system/State'
import { useStudentProgress } from '../../state/progress'
import { useI18n } from '../../i18n'
import { labReducer, loadLab, saveLab, awardScore } from './state'
import { C5_LABS } from './data'
import { useClass5Copy } from './copy'
import { MissionBriefing } from './labs/MissionBriefing'
import { PhishInspector } from './labs/PhishInspector'
import { SocialClassifier } from './labs/SocialClassifier'
import { MalwareClassifier } from './labs/MalwareClassifier'
import { BehaviorAnalyzer } from './labs/BehaviorAnalyzer'
import { AttackChain } from './labs/AttackChain'
import { DefenseBuilder } from './labs/DefenseBuilder'
import { IncidentResponder } from './labs/IncidentResponder'
import { Debrief } from './labs/Debrief'

export function ClassFiveLab() {
  const [state, dispatch] = useReducer(labReducer, undefined, loadLab)
  const navigate = useNavigate()
  const { recordResult } = useStudentProgress()
  const { t } = useI18n()
  const { labs } = useClass5Copy()
  const recorded = useRef(false)

  useEffect(() => {
    saveLab(state)
  }, [state])

  useEffect(() => {
    document.body.classList.toggle('lab-focus', state.isFocus)
    return () => document.body.classList.remove('lab-focus')
  }, [state.isFocus])

  useEffect(() => {
    if (state.complete && !recorded.current) {
      recorded.current = true
      recordResult(5, awardScore(state))
    }
  }, [state.complete, state, recordResult])

  const complete = (milestone?: (typeof C5_LABS)[number]['milestone']) => {
    dispatch({ type: 'COMPLETE_LAB', step: state.step, milestone: milestone ?? undefined })
  }

  const confirmReset = () => {
    if (window.confirm(t('c5.chrome.resetConfirm'))) {
      dispatch({ type: 'RESET' })
      navigate('/class/5', { replace: true })
    }
  }

  return (
    <div className={`lab${state.isFocus ? ' lab--focus' : ''}`}>
      <div className="lab__chrome">
        <div className="container c2-chrome">
          <div className="lab__chrome-inner">
            <Link to="/class/5" className="lab__back" aria-label={t('c5.chrome.backLabel')}>
              <ChevronLeft size={16} strokeWidth={1.75} aria-hidden />
              <span>{t('c5.chrome.backToClass')}</span>
            </Link>

            <div className="lab__meta">
              <span className="text-label muted">{t('c5.chrome.simTitle')}</span>
              <ProgressIndicator step={state.step} total={C5_LABS.length} label={t('c5.chrome.progressLabel')} />
            </div>

            <div className="row">
              <button type="button" className="iconbtn" onClick={() => dispatch({ type: 'FOCUS', value: !state.isFocus })}
                aria-label={state.isFocus ? t('c5.chrome.focusExit') : t('c5.chrome.focusEnter')}
                aria-pressed={state.isFocus} title={t('c5.chrome.focusTitle')}>
                <ScanEye size={17} strokeWidth={1.5} />
              </button>
              <button type="button" className="iconbtn" onClick={confirmReset}
                aria-label={t('c5.chrome.resetLabel')} title={t('c5.chrome.resetTitle')}>
                <RotateCcw size={17} strokeWidth={1.5} />
              </button>
            </div>
          </div>

          <nav className="c2-rail" aria-label={t('c5.chrome.railLabel')}>
            {labs.map((lab, i) => {
              const step = i + 1
              const done = state.completed.includes(step)
              const current = state.step === step
              const open = step <= state.unlocked
              return (
                <button key={lab.key} type="button" disabled={!open}
                  onClick={() => dispatch({ type: 'GOTO', step })}
                  aria-current={current ? 'step' : undefined}
                  aria-label={done ? `${step}. ${lab.title}, ${t('c5.common.completed')}` : `${step}. ${lab.title}`}
                  className={['c2-rail__item', done ? 'is-done' : '', current ? 'is-current' : '', open ? '' : 'is-locked'].filter(Boolean).join(' ')}
                  title={open ? lab.title : t('c5.chrome.lockedLab')}>
                  <span aria-hidden className="c2-rail__num">{String(step).padStart(2, '0')}</span>
                </button>
              )
            })}
          </nav>
        </div>
      </div>

      <div className="lab__body">
        <div className="container">{renderStep()}</div>
      </div>
    </div>
  )

  function renderStep() {
    const step = state.step
    const lab = labs[step - 1]
    const isDone = state.completed.includes(step)
    switch (lab.key) {
      case 'mission': return <MissionBriefing num={step} onComplete={() => complete(undefined)} />
      case 'phish': return <PhishInspector num={step} isDone={isDone} state={state} dispatch={dispatch} onComplete={() => complete('se-found')} />
      case 'social': return <SocialClassifier num={step} isDone={isDone} state={state} dispatch={dispatch} onComplete={() => complete('se-classified')} />
      case 'malware': return <MalwareClassifier num={step} isDone={isDone} state={state} dispatch={dispatch} onComplete={() => complete('malware-classified')} />
      case 'behavior': return <BehaviorAnalyzer num={step} isDone={isDone} state={state} dispatch={dispatch} onComplete={() => complete('behavior-analyzed')} />
      case 'chain': return <AttackChain num={step} isDone={isDone} state={state} dispatch={dispatch} onComplete={() => complete('chain-reconstructed')} />
      case 'defend': return <DefenseBuilder num={step} isDone={isDone} state={state} dispatch={dispatch} onComplete={() => complete('defenses-placed')} />
      case 'respond': return <IncidentResponder num={step} isDone={isDone} state={state} dispatch={dispatch} onComplete={() => complete('response-correct')} />
      case 'debrief': return <Debrief num={step} isDone={isDone} state={state} dispatch={dispatch} onComplete={() => complete('investigation-complete')} onExit={() => navigate('/classes')} />
      default: return (
        <ErrorState title={t('c5.chrome.errUnknownTitle')} body={t('c5.chrome.errUnknownBody')}
          onRetry={() => navigate('/class/5')} />
      )
    }
  }
}
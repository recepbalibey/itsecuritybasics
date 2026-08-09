import { useEffect, useReducer, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ChevronLeft, ScanEye, RotateCcw } from 'lucide-react'
import { ProgressIndicator } from '../../design-system/ProgressIndicator'
import { ErrorState } from '../../design-system/State'
import { useStudentProgress } from '../../state/progress'
import { initialState, labReducer, loadLab, saveLab, type LabAction } from './state'
import { runAttack, scoreRun } from './engine'
import { UnderstandStep } from './steps/UnderstandStep'
import { ReconStep } from './steps/ReconStep'
import { PhishStep } from './steps/PhishStep'
import { ExploitStep } from './steps/ExploitStep'
import { ObjectiveStep } from './steps/ObjectiveStep'
import { DefendStep } from './steps/DefendStep'
import { ReplayStep } from './steps/ReplayStep'
import { CompareStep } from './steps/CompareStep'
import { AssessStep } from './steps/AssessStep'
import { CompleteStep } from './steps/CompleteStep'

const TOTAL_STEPS = 10
const DEFAULTS = initialState()

export function ClassOneLab() {
  const [state, dispatch] = useReducer(labReducer, DEFAULTS, loadLab)
  const navigate = useNavigate()
  const { recordResult } = useStudentProgress()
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
      const score = state.afterRun ? Math.round(scoreRun(state.afterRun).score) : 0
      recordResult(1, score)
    }
  }, [state.complete, state.afterRun, recordResult])

  const dispatch2 = (a: LabAction) => dispatch(a)
  const go = (step: number) => dispatch2({ type: 'GOTO', step })

  const buildAfterRun = () => runAttack(state.defense.enabled, state.attackerPath.objective)

  const runDefense = () => {
    dispatch2({ type: 'SET_AFTER_RUN', run: buildAfterRun() })
    go(7)
  }

  const replay = () => {
    dispatch2({ type: 'SET_AFTER_RUN', run: buildAfterRun() })
  }

  const confirmReset = () => {
    if (window.confirm('Reset this lab? Your current progress in this session will be erased.')) {
      dispatch2({ type: 'RESET' })
      navigate('/class/1', { replace: true })
    }
  }

  const score = state.afterRun ? Math.round(scoreRun(state.afterRun).score) : 0

  const hasMonitoring =
    state.defense.enabled.includes('logging') || state.defense.enabled.includes('edr')
  const hasRecovery = state.defense.enabled.includes('backups')

  return (
    <div className={`lab${state.isFocus ? ' lab--focus' : ''}`}>
      <div className="lab__chrome">
        <div className="container">
          <div className="lab__chrome-inner">
            <Link to="/class/1" className="lab__back" aria-label="Back to class 1">
              <ChevronLeft size={16} strokeWidth={1.75} aria-hidden />
              <span>Class 01</span>
            </Link>

            <div className="lab__meta">
              <span className="text-label muted">Cyber Attack Simulator</span>
              <ProgressIndicator step={state.step} total={TOTAL_STEPS} label="Lab progress" />
            </div>

            <div className="row">
              <button
                type="button"
                className="iconbtn"
                onClick={() => dispatch2({ type: 'FOCUS', value: !state.isFocus })}
                aria-label={state.isFocus ? 'Exit focus mode' : 'Enter focus mode'}
                aria-pressed={state.isFocus}
                title="Project this lab (focus mode)"
              >
                <ScanEye size={17} strokeWidth={1.5} />
              </button>
              <button
                type="button"
                className="iconbtn"
                onClick={confirmReset}
                aria-label="Reset lab"
                title="Reset this lab"
              >
                <RotateCcw size={17} strokeWidth={1.5} />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="lab__body">
        <div className="container">
          {renderStep()}
        </div>
      </div>
    </div>
  )

  function renderStep() {
    switch (state.step) {
      case 1:
        return <UnderstandStep onContinue={() => go(2)} />
      case 2:
        return <ReconStep onContinue={() => go(3)} />
      case 3:
        return (
          <PhishStep
            phish={state.attackerPath.phish}
            onPhish={(phish) => dispatch2({ type: 'SET_PHISH', phish })}
            onContinue={() => go(4)}
          />
        )
      case 4:
        return <ExploitStep onContinue={() => go(5)} />
      case 5:
        return (
          <ObjectiveStep
            objective={state.attackerPath.objective}
            onObjective={(id) => dispatch2({ type: 'SET_OBJECTIVE', id })}
            onContinue={() => go(6)}
          />
        )
      case 6:
        return (
          <DefendStep
            enabled={state.defense.enabled}
            onToggle={(id) => dispatch2({ type: 'TOGGLE_CONTROL', id })}
            onReset={() => dispatch2({ type: 'RESET_CONTROLS' })}
            onRun={runDefense}
          />
        )
      case 7:
        return state.afterRun ? (
          <ReplayStep
            run={state.afterRun}
            onContinue={() => go(8)}
            onReplay={replay}
          />
        ) : (
          <ErrorState
            title="The simulation lost its state."
            body="Your defense run could not be restored."
          />
        )
      case 8:
        return state.afterRun ? (
          <CompareStep
            afterRun={state.afterRun}
            objective={state.attackerPath.objective}
            onContinue={() => go(9)}
          />
        ) : (
          <ErrorState title="Nothing to compare." body="Run the attack first." onRetry={() => go(6)} />
        )
      case 9:
        return (
          <AssessStep
            enabled={state.defense.enabled}
            hasRecovery={hasRecovery}
            hasMonitoring={hasMonitoring}
            objectivesReached={Boolean(state.afterRun?.objectiveExecuted)}
            quiz={state.quiz}
            onAnswer={(q, a) => dispatch2({ type: 'SET_QUIZ', q, a })}
            onContinue={() => dispatch2({ type: 'COMPLETE' })}
          />
        )
      case 10:
        return (
          <CompleteStep score={score} onContinue={() => navigate('/classes')} />
        )
      default:
        return <ErrorState title="Unknown step." body="Return to the lab overview and restart." onRetry={() => navigate('/class/1')} />
    }
  }
}
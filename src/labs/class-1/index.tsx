import { useEffect, useReducer, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ChevronLeft, ScanEye, RotateCcw } from 'lucide-react'
import { ProgressIndicator } from '../../design-system/ProgressIndicator'
import { ErrorState } from '../../design-system/State'
import { useStudentProgress } from '../../state/progress'
import { useI18n } from '../../i18n'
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
  const { t } = useI18n()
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
    if (window.confirm(t('labChrome.resetConfirm'))) {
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
            <Link to="/class/1" className="lab__back" aria-label={t('labChrome.backLabel')}>
              <ChevronLeft size={16} strokeWidth={1.75} aria-hidden />
              <span>{t('labChrome.backToClass', { id: '01' })}</span>
            </Link>

            <div className="lab__meta">
              <span className="text-label muted">{t('labChrome.simTitle')}</span>
              <ProgressIndicator step={state.step} total={TOTAL_STEPS} label={t('labChrome.progressLabel')} />
            </div>

            <div className="row">
              <button
                type="button"
                className="iconbtn"
                onClick={() => dispatch2({ type: 'FOCUS', value: !state.isFocus })}
                aria-label={state.isFocus ? t('labChrome.focusExit') : t('labChrome.focusEnter')}
                aria-pressed={state.isFocus}
                title={t('labChrome.focusTitle')}
              >
                <ScanEye size={17} strokeWidth={1.5} />
              </button>
              <button
                type="button"
                className="iconbtn"
                onClick={confirmReset}
                aria-label={t('labChrome.resetLabel')}
                title={t('labChrome.resetTitle')}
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
            title={t('labChrome.errLostTitle')}
            body={t('labChrome.errLostBody')}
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
          <ErrorState title={t('labChrome.errCompareTitle')} body={t('labChrome.errCompareBody')} onRetry={() => go(6)} />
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
        return <ErrorState title={t('labChrome.errUnknownTitle')} body={t('labChrome.errUnknownBody')} onRetry={() => navigate('/class/1')} />
    }
  }
}
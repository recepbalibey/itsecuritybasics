import { useEffect, useReducer, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ChevronLeft, RotateCcw, ScanEye } from 'lucide-react'
import { ProgressIndicator } from '../../design-system/ProgressIndicator'
import { ErrorState } from '../../design-system/State'
import { useStudentProgress } from '../../state/progress'
import { useI18n } from '../../i18n'
import { labReducer, loadLab, saveLab, awardScore } from './state'
import { C4_LABS } from './data'
import { useClass4Copy } from './copy'
import { MissionBriefing } from './labs/MissionBriefing'
import { Strength } from './labs/Strength'
import { Attack } from './labs/Attack'
import { Storage } from './labs/Storage'
import { SaltPepper } from './labs/SaltPepper'
import { MfaLab } from './labs/MfaLab'
import { AuthzLab } from './labs/AuthzLab'
import { AccessLab } from './labs/AccessLab'
import { BlastRadius } from './labs/BlastRadius'

export function ClassFourLab() {
  const [state, dispatch] = useReducer(labReducer, undefined, loadLab)
  const navigate = useNavigate()
  const { recordResult } = useStudentProgress()
  const { t } = useI18n()
  const { labs } = useClass4Copy()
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
      recordResult(4, awardScore(state))
    }
  }, [state.complete, state, recordResult])

  const complete = (milestone?: (typeof C4_LABS)[number]['milestone']) => {
    dispatch({ type: 'COMPLETE_LAB', step: state.step, milestone: milestone ?? undefined })
  }

  const confirmReset = () => {
    if (window.confirm(t('c4.chrome.resetConfirm'))) {
      dispatch({ type: 'RESET' })
      navigate('/class/4', { replace: true })
    }
  }

  return (
    <div className={`lab${state.isFocus ? ' lab--focus' : ''}`}>
      <div className="lab__chrome">
        <div className="container c2-chrome">
          <div className="lab__chrome-inner">
            <Link to="/class/4" className="lab__back" aria-label={t('c4.chrome.backLabel')}>
              <ChevronLeft size={16} strokeWidth={1.75} aria-hidden />
              <span>{t('c4.chrome.backToClass')}</span>
            </Link>

            <div className="lab__meta">
              <span className="text-label muted">{t('c4.chrome.simTitle')}</span>
              <ProgressIndicator step={state.step} total={C4_LABS.length} label={t('c4.chrome.progressLabel')} />
            </div>

            <div className="row">
              <button
                type="button"
                className="iconbtn"
                onClick={() => dispatch({ type: 'FOCUS', value: !state.isFocus })}
                aria-label={state.isFocus ? t('c4.chrome.focusExit') : t('c4.chrome.focusEnter')}
                aria-pressed={state.isFocus}
                title={t('c4.chrome.focusTitle')}
              >
                <ScanEye size={17} strokeWidth={1.5} />
              </button>
              <button
                type="button"
                className="iconbtn"
                onClick={confirmReset}
                aria-label={t('c4.chrome.resetLabel')}
                title={t('c4.chrome.resetTitle')}
              >
                <RotateCcw size={17} strokeWidth={1.5} />
              </button>
            </div>
          </div>

          <nav className="c2-rail" aria-label={t('c4.chrome.railLabel')}>
            {labs.map((lab, i) => {
              const step = i + 1
              const done = state.completed.includes(step)
              const current = state.step === step
              const open = step <= state.unlocked
              return (
                <button
                  key={lab.key}
                  type="button"
                  disabled={!open}
                  onClick={() => dispatch({ type: 'GOTO', step })}
                  aria-current={current ? 'step' : undefined}
                  aria-label={done ? `${step}. ${lab.title}, ${t('c4.common.completed')}` : `${step}. ${lab.title}`}
                  className={[
                    'c2-rail__item',
                    done ? 'is-done' : '',
                    current ? 'is-current' : '',
                    open ? '' : 'is-locked',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  title={open ? lab.title : t('c4.chrome.lockedLab')}
                >
                  <span aria-hidden className="c2-rail__num">
                    {String(step).padStart(2, '0')}
                  </span>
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
      case 'mission':
        return <MissionBriefing num={step} onComplete={() => complete(undefined)} />
      case 'strength':
        return <Strength num={step} isDone={isDone} state={state} dispatch={dispatch} onComplete={() => complete('strength-understood')} />
      case 'attack':
        return <Attack num={step} isDone={isDone} state={state} dispatch={dispatch} onComplete={() => complete('attack-understood')} />
      case 'storage':
        return <Storage num={step} isDone={isDone} onComplete={() => complete('storage-understood')} />
      case 'salt':
        return <SaltPepper num={step} isDone={isDone} state={state} dispatch={dispatch} onComplete={() => complete('salt-understood')} />
      case 'mfa':
        return <MfaLab num={step} isDone={isDone} state={state} dispatch={dispatch} onComplete={() => complete('mfa-understood')} />
      case 'authz':
        return <AuthzLab num={step} isDone={isDone} state={state} dispatch={dispatch} onComplete={() => complete('authz-understood')} />
      case 'access':
        return <AccessLab num={step} isDone={isDone} state={state} dispatch={dispatch} onComplete={() => complete('access-understood')} />
      case 'blast':
        return <BlastRadius num={step} isDone={isDone} state={state} dispatch={dispatch} onComplete={() => complete('blast-limited')} onExit={() => navigate('/classes')} />
      default:
        return (
          <ErrorState
            title={t('c4.chrome.errUnknownTitle')}
            body={t('c4.chrome.errUnknownBody')}
            onRetry={() => navigate('/class/4')}
          />
        )
    }
  }
}
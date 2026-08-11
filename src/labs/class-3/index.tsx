import { useEffect, useReducer, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ChevronLeft, RotateCcw, ScanEye } from 'lucide-react'
import { ProgressIndicator } from '../../design-system/ProgressIndicator'
import { ErrorState } from '../../design-system/State'
import { useStudentProgress } from '../../state/progress'
import { useI18n } from '../../i18n'
import { labReducer, loadLab, saveLab, awardScore } from './state'
import { C3_LABS } from './data'
import { useClass3Copy } from './copy'
import { MissionBriefing } from './labs/MissionBriefing'
import { FakeKey } from './labs/FakeKey'
import { Explorer } from './labs/Explorer'
import { ChainBuild } from './labs/ChainBuild'
import { BreakChain } from './labs/BreakChain'
import { Validate } from './labs/Validate'
import { Revoke } from './labs/Revoke'
import { HashLab } from './labs/HashLab'
import { Integrity } from './labs/Integrity'
import { CollisionLab } from './labs/CollisionLab'
import { Investigate } from './labs/Investigate'

export function ClassThreeLab() {
  const [state, dispatch] = useReducer(labReducer, undefined, loadLab)
  const navigate = useNavigate()
  const { recordResult } = useStudentProgress()
  const { t } = useI18n()
  const { labs } = useClass3Copy()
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
      recordResult(3, awardScore(state))
    }
  }, [state.complete, state, recordResult])

  const complete = (milestone?: (typeof C3_LABS)[number]['milestone']) => {
    dispatch({ type: 'COMPLETE_LAB', step: state.step, milestone: milestone ?? undefined })
  }

  const confirmReset = () => {
    if (window.confirm(t('c3.chrome.resetConfirm'))) {
      dispatch({ type: 'RESET' })
      navigate('/class/3', { replace: true })
    }
  }

  return (
    <div className={`lab${state.isFocus ? ' lab--focus' : ''}`}>
      <div className="lab__chrome">
        <div className="container c2-chrome">
          <div className="lab__chrome-inner">
            <Link to="/class/3" className="lab__back" aria-label={t('c3.chrome.backLabel')}>
              <ChevronLeft size={16} strokeWidth={1.75} aria-hidden />
              <span>{t('c3.chrome.backToClass')}</span>
            </Link>

            <div className="lab__meta">
              <span className="text-label muted">{t('c3.chrome.simTitle')}</span>
              <ProgressIndicator
                step={state.step}
                total={C3_LABS.length}
                label={t('c3.chrome.progressLabel')}
              />
            </div>

            <div className="row">
              <button
                type="button"
                className="iconbtn"
                onClick={() => dispatch({ type: 'FOCUS', value: !state.isFocus })}
                aria-label={state.isFocus ? t('c3.chrome.focusExit') : t('c3.chrome.focusEnter')}
                aria-pressed={state.isFocus}
                title={t('c3.chrome.focusTitle')}
              >
                <ScanEye size={17} strokeWidth={1.5} />
              </button>
              <button
                type="button"
                className="iconbtn"
                onClick={confirmReset}
                aria-label={t('c3.chrome.resetLabel')}
                title={t('c3.chrome.resetTitle')}
              >
                <RotateCcw size={17} strokeWidth={1.5} />
              </button>
            </div>
          </div>

          <nav className="c2-rail" aria-label={t('c3.chrome.railLabel')}>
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
                  aria-label={done ? `${step}. ${lab.title}, ${t('c3.common.completed')}` : `${step}. ${lab.title}`}
                  className={[
                    'c2-rail__item',
                    done ? 'is-done' : '',
                    current ? 'is-current' : '',
                    open ? '' : 'is-locked',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  title={open ? lab.title : t('c3.chrome.lockedLab')}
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
      case 'fakekey':
        return <FakeKey num={step} isDone={isDone} onComplete={() => complete('key-distribution-understood')} />
      case 'explorer':
        return (
          <Explorer
            num={step}
            isDone={isDone}
            onComplete={() => complete('certificate-explored')}
            onHash={() => dispatch({ type: 'ADD_HASH' })}
          />
        )
      case 'chain':
        return (
          <ChainBuild
            num={step}
            isDone={isDone}
            onComplete={() => complete('chain-built')}
            onChain={(ok) => dispatch({ type: 'ADD_CHAIN', ok })}
          />
        )
      case 'breakchain':
        return (
          <BreakChain
            num={step}
            isDone={isDone}
            onComplete={() => complete('chain-broken')}
            onChain={(ok) => dispatch({ type: 'ADD_CHAIN', ok })}
          />
        )
      case 'validate':
        return (
          <Validate
            num={step}
            isDone={isDone}
            onComplete={() => complete('validation-mastered')}
            onVerdict={(correct, total) => dispatch({ type: 'SET_VERDICT', correct, total })}
            onChecks={(passed, total) => dispatch({ type: 'ADD_CHECKS', passed, total })}
          />
        )
      case 'revoke':
        return <Revoke num={step} isDone={isDone} onComplete={() => complete('revocation-understood')} />
      case 'hash':
        return (
          <HashLab
            num={step}
            isDone={isDone}
            onComplete={() => complete('hash-observed')}
            onHash={() => dispatch({ type: 'ADD_HASH' })}
          />
        )
      case 'integrity':
        return (
          <Integrity
            num={step}
            isDone={isDone}
            onComplete={() => complete('integrity-understood')}
            onHash={() => dispatch({ type: 'ADD_HASH' })}
          />
        )
      case 'collision':
        return <CollisionLab num={step} isDone={isDone} onComplete={() => complete('collision-understood')} />
      case 'investigate':
        return (
          <Investigate
            num={step}
            isDone={isDone}
            state={state}
            onComplete={() => complete('investigation-complete')}
            onFinal={(correct, total) => dispatch({ type: 'SET_FINAL', correct, total })}
            onExit={() => navigate('/classes')}
          />
        )
      default:
        return (
          <ErrorState
            title={t('c3.chrome.errUnknownTitle')}
            body={t('c3.chrome.errUnknownBody')}
            onRetry={() => navigate('/class/3')}
          />
        )
    }
  }
}
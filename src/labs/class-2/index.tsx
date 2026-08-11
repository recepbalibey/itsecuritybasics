import { useEffect, useReducer, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ChevronLeft, RotateCcw, ScanEye } from 'lucide-react'
import { ProgressIndicator } from '../../design-system/ProgressIndicator'
import { ErrorState } from '../../design-system/State'
import { useStudentProgress } from '../../state/progress'
import { useI18n } from '../../i18n'
import { labReducer, loadLab, saveLab, awardScore } from './state'
import { C2_LABS } from './data'
import { useClass2Copy } from './copy'
import { MissionControl } from './labs/MissionControl'
import { CipherLab } from './labs/CipherLab'
import { BreakCipher } from './labs/BreakCipher'
import { SymmetricLab } from './labs/SymmetricLab'
import { KeyExchangeLab } from './labs/KeyExchangeLab'
import { PubPrivLab } from './labs/PubPrivLab'
import { HybridLab } from './labs/HybridLab'
import { HashLab } from './labs/HashLab'
import { CollisionLab } from './labs/CollisionLab'
import { MacSigLab } from './labs/MacSigLab'
import { ChallengeLab } from './labs/ChallengeLab'
import { DebriefLab } from './labs/DebriefLab'

export function ClassTwoLab() {
  const [state, dispatch] = useReducer(labReducer, undefined, loadLab)
  const navigate = useNavigate()
  const { recordResult } = useStudentProgress()
  const { t } = useI18n()
  const { labs } = useClass2Copy()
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
      recordResult(2, awardScore(state))
    }
  }, [state.complete, state, recordResult])

  const complete = (milestone?: (typeof C2_LABS)[number]['milestone']) => {
    dispatch({ type: 'COMPLETE_LAB', step: state.step, milestone: milestone ?? undefined })
  }

  const confirmReset = () => {
    if (window.confirm(t('c2.chrome.resetConfirm'))) {
      dispatch({ type: 'RESET' })
      navigate('/class/2', { replace: true })
    }
  }

  return (
    <div className={`lab${state.isFocus ? ' lab--focus' : ''}`}>
      <div className="lab__chrome">
        <div className="container c2-chrome">
          <div className="lab__chrome-inner">
            <Link to="/class/2" className="lab__back" aria-label={t('c2.chrome.backLabel')}>
              <ChevronLeft size={16} strokeWidth={1.75} aria-hidden />
              <span>{t('c2.chrome.backToClass')}</span>
            </Link>

            <div className="lab__meta">
              <span className="text-label muted">{t('c2.chrome.simTitle')}</span>
              <ProgressIndicator
                step={state.step}
                total={C2_LABS.length}
                label={t('c2.chrome.progressLabel')}
              />
            </div>

            <div className="row">
              <button
                type="button"
                className="iconbtn"
                onClick={() => dispatch({ type: 'FOCUS', value: !state.isFocus })}
                aria-label={state.isFocus ? t('c2.chrome.focusExit') : t('c2.chrome.focusEnter')}
                aria-pressed={state.isFocus}
                title={t('c2.chrome.focusTitle')}
              >
                <ScanEye size={17} strokeWidth={1.5} />
              </button>
              <button
                type="button"
                className="iconbtn"
                onClick={confirmReset}
                aria-label={t('c2.chrome.resetLabel')}
                title={t('c2.chrome.resetTitle')}
              >
                <RotateCcw size={17} strokeWidth={1.5} />
              </button>
            </div>
          </div>

          <nav className="c2-rail" aria-label={t('c2.chrome.railLabel')}>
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
                  aria-label={done ? `${step}. ${lab.title}, ${t('c2.common.completed')}` : `${step}. ${lab.title}`}
                  className={[
                    'c2-rail__item',
                    done ? 'is-done' : '',
                    current ? 'is-current' : '',
                    open ? '' : 'is-locked',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  title={open ? lab.title : t('c2.chrome.lockedLab')}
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
        return <MissionControl num={step} onComplete={() => complete(undefined)} />
      case 'cipher':
        return (
          <CipherLab
            num={step}
            isDone={isDone}
            onComplete={() => complete('cipher-encrypted')}
          />
        )
      case 'break':
        return (
          <BreakCipher
            num={step}
            isDone={isDone}
            onComplete={() => complete('cipher-broken')}
          />
        )
      case 'symmetric':
        return (
          <SymmetricLab
            num={step}
            isDone={isDone}
            onComplete={() => complete('aes-understood')}
          />
        )
      case 'keyexchange':
        return (
          <KeyExchangeLab
            num={step}
            isDone={isDone}
            onComplete={() => complete('key-exchange-understood')}
          />
        )
      case 'keys':
        return (
          <PubPrivLab
            num={step}
            isDone={isDone}
            onComplete={() => complete('keys-understood')}
          />
        )
      case 'hybrid':
        return (
          <HybridLab
            num={step}
            isDone={isDone}
            onComplete={() => complete('hybrid-understood')}
          />
        )
      case 'hash':
        return (
          <HashLab
            num={step}
            isDone={isDone}
            onComplete={() => complete('hash-understood')}
          />
        )
      case 'collision':
        return (
          <CollisionLab
            num={step}
            isDone={isDone}
            onComplete={() => complete('collision-found')}
          />
        )
      case 'macsig':
        return (
          <MacSigLab
            num={step}
            isDone={isDone}
            onComplete={() => complete('signature-verified')}
            onDecision={(correct) => dispatch({ type: 'SET_DECISION', correct })}
          />
        )
      case 'challenge':
        return (
          <ChallengeLab
            num={step}
            isDone={isDone}
            onComplete={() => complete('challenge-solved')}
            onScore={(correct, total) => dispatch({ type: 'SET_CHALLENGE', correct, total })}
          />
        )
      case 'debrief':
        return (
          <DebriefLab
            num={step}
            isDone={isDone}
            state={state}
            onComplete={() => complete('debrief-done')}
            onContinue={() => navigate('/classes')}
          />
        )
      default:
        return (
          <ErrorState
            title={t('c2.chrome.errUnknownTitle')}
            body={t('c2.chrome.errUnknownBody')}
            onRetry={() => navigate('/class/2')}
          />
        )
    }
  }
}
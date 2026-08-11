import { useState, useMemo } from 'react'
import { ArrowRight, CheckCircle2, AlertTriangle, ChevronUp, ChevronDown } from 'lucide-react'
import { LabFrame, Callout } from '../components/LabFrame'
import { Button } from '../../../design-system/Button'
import { Status } from '../../../design-system/Status'
import { useClass5Copy } from '../copy'
import { useI18n } from '../../../i18n'
import { CHAIN_EVENTS } from '../data'
import { checkChainOrder, shuffledEvents, type ChainStage } from '../logic/chain'
import type { Lab5Action, Lab5State } from '../types'

interface Props {
  num: number
  isDone: boolean
  state: Lab5State
  dispatch: (a: Lab5Action) => void
  onComplete: () => void
}

export function AttackChain({ num, isDone, dispatch, onComplete }: Props) {
  const { t } = useI18n()
  const { labs } = useClass5Copy()
  const lab = labs[num - 1]

  const initialOrder = useMemo(() => shuffledEvents([...CHAIN_EVENTS]), [])
  const [order, setOrder] = useState(initialOrder)
  const [checked, setChecked] = useState(false)
  const [result, setResult] = useState<{
    correct: boolean
    positions: boolean[]
    correctCount: number
  } | null>(null)
  const [detailId, setDetailId] = useState<string | null>(null)

  const moveUp = (idx: number) => {
    if (idx <= 0 || checked) return
    setOrder((prev) => {
      const next = [...prev]
      ;[next[idx - 1], next[idx]] = [next[idx], next[idx - 1]]
      return next
    })
  }

  const moveDown = (idx: number) => {
    if (idx >= order.length - 1 || checked) return
    setOrder((prev) => {
      const next = [...prev]
      ;[next[idx], next[idx + 1]] = [next[idx + 1], next[idx]]
      return next
    })
  }

  const handleCheck = () => {
    const res = checkChainOrder(order.map((e) => e.stage))
    setResult(res)
    setChecked(true)
    dispatch({ type: 'SET_CHAIN', correct: res.correctCount, total: order.length })
  }

  const handleRetry = () => {
    setChecked(false)
    setResult(null)
  }


  return (
    <LabFrame kicker={lab.kicker} title={lab.title} guidance={lab.guidance} completed={isDone}>
      <div className="stack-5">
        <Callout label={t('c5.chain.question')}>
          <p className="muted">{t('c5.chain.lead')}</p>
        </Callout>

        <div className="c5-chain">
          {order.map((event, idx) => {
            const pos = result?.positions[idx]
            const isCorrect = pos === true
            const isWrong = pos === false
            const stage = event.stage as ChainStage
            return (
              <div
                key={event.id}
                className={`c5-chain__stage${isCorrect ? ' is-correct' : ''}${isWrong ? ' is-wrong' : ''}${detailId === event.id ? ' is-expanded' : ''}`}
              >
                <div className="c5-chain__num">{idx + 1}</div>
                <div className="c5-chain__label">
                  <button
                    type="button"
                    className="c5-chain__title"
                    onClick={() => {
                      if (checked) {
                        setDetailId(detailId === event.id ? null : event.id)
                      }
                    }}
                  >
                    {t(`c5.chain.stage.${stage}`)}
                  </button>
                  {isCorrect ? (
                    <CheckCircle2 size={14} strokeWidth={2} aria-hidden className="c5-chain__icon" />
                  ) : isWrong ? (
                    <AlertTriangle size={14} strokeWidth={1.5} aria-hidden className="c5-chain__icon" />
                  ) : null}
                </div>
                {!checked ? (
                  <div className="c5-chain__actions">
                    <button
                      type="button"
                      className="c5-chain__arrow"
                      onClick={() => moveUp(idx)}
                      disabled={idx === 0}
                      title={t('c5.chain.moveUp')}
                    >
                      <ChevronUp size={14} strokeWidth={2} />
                    </button>
                    <button
                      type="button"
                      className="c5-chain__arrow"
                      onClick={() => moveDown(idx)}
                      disabled={idx === order.length - 1}
                      title={t('c5.chain.moveDown')}
                    >
                      <ChevronDown size={14} strokeWidth={2} />
                    </button>
                  </div>
                ) : null}

                {detailId === event.id ? (
                  <div className="c5-chain__detail">
                    <div className="c5-chain__detail-row">
                      <span className="text-label">{t('c5.chain.vizEvidence')}</span>
                      <p className="muted">{event.evidence}</p>
                    </div>
                    <div className="c5-chain__detail-row">
                      <span className="text-label">{t('c5.chain.vizObjective')}</span>
                      <p className="muted">{event.objective}</p>
                    </div>
                    <div className="c5-chain__detail-row">
                      <span className="text-label">{t('c5.chain.vizDefense')}</span>
                      <p className="muted">{event.defense}</p>
                    </div>
                  </div>
                ) : null}
              </div>
            )
          })}
        </div>

        {!checked ? (
          <div className="row">
            <Button onClick={handleCheck}>
              {t('c5.common.check')}
            </Button>
          </div>
        ) : (
          <>
            <div className="row">
              <Status
                tone={result?.correct ? 'accent' : 'neutral'}
                icon={result?.correct ? 'check' : 'info'}
              >
                {t('c5.chain.correctCount', {
                  n: result?.correctCount ?? 0,
                  total: order.length,
                })}
              </Status>
            </div>

            {!result?.correct ? (
              <div className="row">
                <Button variant="secondary" onClick={handleRetry}>
                  {t('c5.chain.retry')}
                </Button>
              </div>
            ) : null}

            <div className="row">
              <Button onClick={onComplete}>
                {t('c5.common.continue')}
                <ArrowRight size={16} strokeWidth={1.75} aria-hidden />
              </Button>
            </div>
          </>
        )}
      </div>
    </LabFrame>
  )
}

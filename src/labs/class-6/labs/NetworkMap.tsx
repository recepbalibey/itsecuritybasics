import { useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { LabFrame, Callout } from '../components/LabFrame'
import { Button } from '../../../design-system/Button'
import { Status } from '../../../design-system/Status'
import { useClass6Copy } from '../copy'
import { useI18n } from '../../../i18n'
import { NETWORK_NODES, TRUST_ZONE_QUESTION } from '../data'
import type { Lab6Action, Lab6State } from '../types'
import type { Zone } from '../logic/topology'

const ZONES: Zone[] = ['INTERNET', 'DMZ', 'INTERNAL']

interface Props {
  num: number
  isDone: boolean
  state: Lab6State
  dispatch: (a: Lab6Action) => void
  onComplete: () => void
}

export function NetworkMap({ num, isDone, dispatch, onComplete }: Props) {
  const { t } = useI18n()
  const { labs } = useClass6Copy()
  const lab = labs[num - 1]

  const [selectedNode, setSelectedNode] = useState<string | null>(null)
  const [quizAnswer, setQuizAnswer] = useState<number | null>(null)
  const [quizSubmitted, setQuizSubmitted] = useState(false)

  const correct = quizAnswer === TRUST_ZONE_QUESTION.correct
  const canContinue = quizSubmitted && !isDone

  const handleQuizSubmit = (index: number) => {
    if (isDone || quizSubmitted) return
    setQuizAnswer(index)
    setQuizSubmitted(true)
    dispatch({ type: 'ADD_PACKET', ok: index === TRUST_ZONE_QUESTION.correct })
  }

  return (
    <LabFrame kicker={lab.kicker} title={lab.title} guidance={lab.guidance} completed={isDone}>
      <div className="stack-5">
        <Callout label={t('c6.network.lead')}>
          <p className="muted">{t('c6.network.desc')}</p>
        </Callout>

        <div className="stack-3">
          {ZONES.map((zone) => {
            const nodes = NETWORK_NODES.filter((n) => n.zone === zone)
            return (
              <div key={zone} className="c6-network__zone">
                <h3 className="text-label">{t('c6.network.zone.' + zone.toLowerCase())}</h3>
                <div className="c6-network__nodes">
                  {nodes.map((node) => (
                    <button
                      key={node.id}
                      type="button"
                      className={'c6-network__node' + (selectedNode === node.id ? ' is-selected' : '') + (node.exposed ? ' is-exposed' : '')}
                      onClick={() => setSelectedNode(node.id === selectedNode ? null : node.id)}
                      disabled={isDone}
                    >
                      <span className="c6-network__node-label">{node.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            )
          })}
        </div>

        {selectedNode ? (() => {
          const node = NETWORK_NODES.find((n) => n.id === selectedNode)!
          return (
            <Callout label={t('c6.network.details')} tone="neutral">
              <div className="c6-network__detail">
                <span className="text-label muted">{t('c6.network.labelField')}</span>
                <span>{node.label}</span>
              </div>
              <div className="c6-network__detail">
                <span className="text-label muted">{t('c6.network.ipField')}</span>
                <span className="mono">{node.ip}</span>
              </div>
              <div className="c6-network__detail">
                <span className="text-label muted">{t('c6.network.purposeField')}</span>
                <span>{node.purpose}</span>
              </div>
              <div className="c6-network__detail">
                <span className="text-label muted">{t('c6.network.exposedField')}</span>
                <span>{node.exposed ? t('c6.network.exposedYes') : t('c6.network.exposedNo')}</span>
              </div>
            </Callout>
          )
        })() : null}

        <Callout label={t('c6.network.quizTitle')}>
          <p className="muted">{TRUST_ZONE_QUESTION.question}</p>
          <div className="c2-panel">
            <span className="text-label">{t('c6.network.chooseOne')}</span>
            <div className="stack-2">
            {TRUST_ZONE_QUESTION.options.map((opt, i) => (
              <button
                key={i}
                type="button"
                className={'c5-decision' + (quizAnswer === i ? ' is-selected' : '') + (quizSubmitted && i === TRUST_ZONE_QUESTION.correct ? ' is-correct' : '') + (quizSubmitted && quizAnswer === i && i !== TRUST_ZONE_QUESTION.correct ? ' is-wrong' : '')}
                onClick={() => handleQuizSubmit(i)}
                disabled={isDone || quizSubmitted}
              >
                {opt}
              </button>
            ))}
            </div>
          </div>
        </Callout>

        {quizSubmitted ? (
          <Status tone={correct ? 'accent' : 'neutral'} icon={correct ? 'check' : 'info'}>
            {correct ? t('c6.network.correct') : TRUST_ZONE_QUESTION.explanation}
          </Status>
        ) : null}

        {canContinue ? (
          <div className="row">
            <Button onClick={onComplete}>
              {t('c6.common.continue')}
              <ArrowRight size={16} strokeWidth={1.75} aria-hidden />
            </Button>
          </div>
        ) : null}
      </div>
    </LabFrame>
  )
}

import { useState } from 'react'
import { ArrowRight, ArrowUp, ArrowDown, CheckCircle2 } from 'lucide-react'
import { LabFrame, Callout } from '../components/LabFrame'
import { Button } from '../../../design-system/Button'
import { Status } from '../../../design-system/Status'
import { useClass6Copy } from '../copy'
import { useI18n } from '../../../i18n'
import { ORDERING_RULES, ORDERING_TEST_PACKET } from '../data'
import { evaluatePacket } from '../logic/firewall'
import type { FirewallRule, RuleEvaluation } from '../logic/firewall'
import type { Lab6Action, Lab6State } from '../types'

interface Props {
  num: number
  isDone: boolean
  state: Lab6State
  dispatch: (a: Lab6Action) => void
  onComplete: () => void
}

export function RuleOrder({ num, isDone, dispatch, onComplete }: Props) {
  const { t } = useI18n()
  const { labs } = useClass6Copy()
  const lab = labs[num - 1]

  const [rules, setRules] = useState<FirewallRule[]>([...ORDERING_RULES])
  const [evaluation, setEvaluation] = useState<RuleEvaluation | null>(null)
  const [evaluationOrderA, setEvaluationOrderA] = useState<RuleEvaluation | null>(null)
  const [evaluationOrderB, setEvaluationOrderB] = useState<RuleEvaluation | null>(null)
  const [bothEvaluated, setBothEvaluated] = useState(false)
  const [dispatched, setDispatched] = useState(false)

  const canContinue = bothEvaluated && !isDone

  const moveRule = (index: number, direction: 'up' | 'down') => {
    if (isDone) return
    const next = [...rules]
    const target = direction === 'up' ? index - 1 : index + 1
    if (target < 0 || target >= next.length) return
    ;[next[index], next[target]] = [next[target], next[index]]
    const updated = next.map((r, i) => ({ ...r, priority: i + 1 }))
    setRules(updated)
    setEvaluation(null)
  }

  const handleEvaluate = () => {
    const result = evaluatePacket(ORDERING_TEST_PACKET, rules, 'DENY')
    setEvaluation(result)

    const correctOrder = [...ORDERING_RULES].sort((a, b) => a.priority - b.priority)
    const reversedOrder = [...ORDERING_RULES].sort((a, b) => b.priority - a.priority)
    const resultCorrect = evaluatePacket(ORDERING_TEST_PACKET, correctOrder, 'DENY')
    const resultReversed = evaluatePacket(ORDERING_TEST_PACKET, reversedOrder, 'DENY')
    setEvaluationOrderA(resultCorrect)
    setEvaluationOrderB(resultReversed)
    setBothEvaluated(true)

    if (!dispatched) {
      dispatch({ type: 'ADD_ORDER', ok: result.action === 'ALLOW' })
      setDispatched(true)
    }
  }

  const correctOrder = [...ORDERING_RULES].sort((a, b) => a.priority - b.priority)
  const reversedOrder = [...ORDERING_RULES].sort((a, b) => b.priority - a.priority)
  const resultCorrect = evaluationOrderA || evaluatePacket(ORDERING_TEST_PACKET, correctOrder, 'DENY')
  const resultReversed = evaluationOrderB || evaluatePacket(ORDERING_TEST_PACKET, reversedOrder, 'DENY')

  return (
    <LabFrame kicker={lab.kicker} title={lab.title} guidance={lab.guidance} completed={isDone}>
      <div className="stack-5">
        <Callout label={t('c6.ordering.lead')}>
          <p className="muted">{t('c6.ordering.desc')}</p>
        </Callout>

        <div className="c6-rule-table">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>{t('c6.ordering.th.action')}</th>
                <th>{t('c6.ordering.th.desc')}</th>
                <th>{t('c6.ordering.th.move')}</th>
              </tr>
            </thead>
            <tbody>
              {rules.map((rule, i) => (
                <tr key={rule.id}>
                  <td className="mono">{i + 1}</td>
                  <td><span className={'tag' + (rule.action === 'ALLOW' ? ' tag--accent' : ' tag--neutral')}>{rule.action}</span></td>
                  <td>{rule.description}</td>
                  <td>
                    <div className="row">
                      <button type="button" className="iconbtn" onClick={() => moveRule(i, 'up')} disabled={isDone || i === 0} aria-label={t('c6.ordering.moveUp')}>
                        <ArrowUp size={14} strokeWidth={1.5} />
                      </button>
                      <button type="button" className="iconbtn" onClick={() => moveRule(i, 'down')} disabled={isDone || i === rules.length - 1} aria-label={t('c6.ordering.moveDown')}>
                        <ArrowDown size={14} strokeWidth={1.5} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <Callout label={t('c6.ordering.testPacket')} tone="neutral">
          <p className="mono">
            {ORDERING_TEST_PACKET.sourceIP}:{ORDERING_TEST_PACKET.sourcePort} → {ORDERING_TEST_PACKET.destinationIP}:{ORDERING_TEST_PACKET.destinationPort} ({ORDERING_TEST_PACKET.protocol}, {ORDERING_TEST_PACKET.direction})
          </p>
        </Callout>

        <div className="row">
          <Button onClick={handleEvaluate}>
            {t('c6.ordering.evaluateBtn')}
          </Button>
        </div>

        {evaluation ? (
          <Status tone={evaluation.action === 'ALLOW' ? 'accent' : 'neutral'} icon={evaluation.action === 'ALLOW' ? 'check' : 'info'}>
            {evaluation.action === 'ALLOW' ? t('c6.ordering.resultAllow') : t('c6.ordering.resultDeny')}
            {' , ' + evaluation.reason}
          </Status>
        ) : null}

        {bothEvaluated ? (
          <Callout label={t('c6.ordering.comparisonTitle')}>
            <div className="stack-2">
              <div className="row">
                <CheckCircle2 size={14} strokeWidth={1.5} aria-hidden />
                <span className="muted">
                  {t('c6.ordering.correctOrder')}: {resultCorrect.action} , {resultCorrect.reason}
                </span>
              </div>
              <div className="row">
                <span className="text-label muted">vs</span>
                <span className="muted">
                  {t('c6.ordering.wrongOrder')}: {resultReversed.action} , {resultReversed.reason}
                </span>
              </div>
            </div>
          </Callout>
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

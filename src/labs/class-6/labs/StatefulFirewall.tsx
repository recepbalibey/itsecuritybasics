import { useState } from 'react'
import { ArrowRight, Play } from 'lucide-react'
import { LabFrame, Callout } from '../components/LabFrame'
import { Button } from '../../../design-system/Button'
import { Status } from '../../../design-system/Status'
import { useClass6Copy } from '../copy'
import { useI18n } from '../../../i18n'
import { createStateTable, addConnection, checkStateful } from '../logic/stateful'
import { STATEFUL_SAMPLE } from '../data'
import type { StateTable } from '../logic/stateful'
import type { Lab6Action, Lab6State } from '../types'

type Phase = 1 | 2 | 3

const REASON_OPTIONS = [
  'The firewall recognised the IP range.',
  'The connection matched existing state in the table.',
  'Return traffic is always allowed by default.',
  'The protocol header contained a valid checksum.',
]

interface Props {
  num: number
  isDone: boolean
  state: Lab6State
  dispatch: (a: Lab6Action) => void
  onComplete: () => void
}

export function StatefulFirewall({ num, isDone, dispatch, onComplete }: Props) {
  const { t } = useI18n()
  const { labs } = useClass6Copy()
  const lab = labs[num - 1]

  const [table, setTable] = useState<StateTable>(() => {
    const base = createStateTable()
    for (const entry of STATEFUL_SAMPLE) {
      base.connections.push(entry)
    }
    return base
  })
  
  const [engagedPhases, setEngagedPhases] = useState<Set<Phase>>(new Set())
  const [phase1Result, setPhase1Result] = useState<string | null>(null)
  const [phase1Established, setPhase1Established] = useState(false)
  const [phase2Result, setPhase2Result] = useState<string | null>(null)
  const [phase3Result, setPhase3Result] = useState<string | null>(null)
  const [quizAnswer, setQuizAnswer] = useState<number | null>(null)
  const [quizDone, setQuizDone] = useState(false)

  const allEngaged = engagedPhases.has(1) && engagedPhases.has(2) && engagedPhases.has(3) && quizDone

  const markEngaged = (p: Phase) => {
    setEngagedPhases((prev) => new Set(prev).add(p))
  }

  const handleSend = () => {
    const result = checkStateful(table, '10.0.0.20', 51222, '203.0.113.50', 443, 'TCP', false)
    setPhase1Result(result.reason)
    if (result.allowed && result.state === 'NEW') {
      const updated = addConnection(table, {
        sourceIP: '10.0.0.20',
        sourcePort: 51222,
        destIP: '203.0.113.50',
        destPort: 443,
        protocol: 'TCP',
        state: 'NEW',
      })
      setTable(updated)
    }
  }

  const handleEstablish = () => {
    const updated = addConnection(table, {
      sourceIP: '10.0.0.20',
      sourcePort: 51222,
      destIP: '203.0.113.50',
      destPort: 443,
      protocol: 'TCP',
      state: 'ESTABLISHED',
    })
    setTable(updated)
    setPhase1Established(true)
    markEngaged(1)
  }

  const handleTestReturn = () => {
    const result = checkStateful(table, '203.0.113.50', 443, '10.0.0.20', 51222, 'TCP', true)
    setPhase2Result(result.reason)
    markEngaged(2)
  }

  const handleTestUnsolicited = () => {
    const result = checkStateful(table, '203.0.113.80', 55000, '10.0.0.20', 443, 'TCP', true)
    setPhase3Result(result.reason)
    markEngaged(3)
  }

  const handleQuiz = (idx: number) => {
    if (quizDone || isDone) return
    setQuizAnswer(idx)
    setQuizDone(true)
    dispatch({ type: 'ADD_STATEFUL', ok: idx === 1 })
  }

  return (
    <LabFrame kicker={lab.kicker} title={lab.title} guidance={lab.guidance} completed={isDone}>
      <div className="stack-5">
        <Callout label={t('c6.stateful.lead')}>
          <p className="muted">{t('c6.stateful.desc')}</p>
        </Callout>

        <div className="c6-state__table">
          <span className="text-label">{t('c6.stateful.tableTitle')}</span>
          <div className="c6-state__header">
            <span className="muted">{t('c6.stateful.th.source')}</span>
            <span className="muted">{t('c6.stateful.th.sport')}</span>
            <span className="muted">{t('c6.stateful.th.dest')}</span>
            <span className="muted">{t('c6.stateful.th.dport')}</span>
            <span className="muted">{t('c6.stateful.th.proto')}</span>
            <span className="muted">{t('c6.stateful.th.state')}</span>
          </div>
          {table.connections.map((conn, i) => (
            <div key={i} className="c6-state__row">
              <span className="mono">{conn.sourceIP}</span>
              <span className="mono">{conn.sourcePort}</span>
              <span className="mono">{conn.destIP}</span>
              <span className="mono">{conn.destPort}</span>
              <span className="mono">{conn.protocol}</span>
              <span className="tag tag--accent">{conn.state}</span>
            </div>
          ))}
          {table.connections.length === 0 ? (
            <p className="muted" style={{ padding: 'var(--space-2)' }}>{t('c6.stateful.emptyTable')}</p>
          ) : null}
        </div>

        <Callout label={t('c6.stateful.phase1')} tone="neutral">
          <p className="muted">{t('c6.stateful.phase1Desc')}</p>
          <p className="mono">10.0.0.20:51222 → 203.0.113.50:443 TCP</p>
          <div className="row" style={{ gap: 'var(--space-2)', marginTop: 'var(--space-2)' }}>
            <Button onClick={handleSend} disabled={phase1Result !== null || isDone}>
              <Play size={16} strokeWidth={1.75} aria-hidden />
              {t('c6.stateful.sendBtn')}
            </Button>
          </div>
          {phase1Result ? (
            <Status tone="accent" icon="check">
              {phase1Result}
            </Status>
          ) : null}
          {phase1Result && !phase1Established ? (
            <div className="row" style={{ marginTop: 'var(--space-2)' }}>
              <Button onClick={handleEstablish} disabled={isDone}>
                {t('c6.stateful.establishBtn')}
              </Button>
            </div>
          ) : null}
        </Callout>

        {phase1Established ? (
          <Callout label={t('c6.stateful.phase2')} tone="neutral">
            <p className="muted">{t('c6.stateful.phase2Desc')}</p>
            <p className="mono">203.0.113.50:443 → 10.0.0.20:51222 TCP (INBOUND)</p>
            <div className="row" style={{ gap: 'var(--space-2)', marginTop: 'var(--space-2)' }}>
              <Button onClick={handleTestReturn} disabled={phase2Result !== null || isDone}>
                {t('c6.stateful.testBtn')}
              </Button>
            </div>
            {phase2Result ? (
              <Status tone="accent" icon="check">
                {phase2Result}
              </Status>
            ) : null}
          </Callout>
        ) : null}

        {phase2Result ? (
          <Callout label={t('c6.stateful.phase3')} tone="neutral">
            <p className="muted">{t('c6.stateful.phase3Desc')}</p>
            <p className="mono">203.0.113.80:55000 → 10.0.0.20:51222 TCP (INBOUND)</p>
            <div className="row" style={{ gap: 'var(--space-2)', marginTop: 'var(--space-2)' }}>
              <Button onClick={handleTestUnsolicited} disabled={phase3Result !== null || isDone}>
                {t('c6.stateful.testBtn')}
              </Button>
            </div>
            {phase3Result ? (
              <Status tone="neutral" icon="info">
                {phase3Result}
              </Status>
            ) : null}
          </Callout>
        ) : null}

        {phase3Result ? (
          <Callout label={t('c6.stateful.question')}>
            <p className="muted">{t('c6.stateful.questionDesc')}</p>
            <div className="c2-panel">
              <span className="text-label">{t('c6.stateful.chooseOne')}</span>
              <div className="stack-2">
              {REASON_OPTIONS.map((opt, i) => (
                <button
                  key={i}
                  type="button"
                  className={'c5-decision' + (quizAnswer === i ? ' is-selected' : '') + (quizDone && i === 1 ? ' is-correct' : '') + (quizDone && quizAnswer === i && i !== 1 ? ' is-wrong' : '')}
                  onClick={() => handleQuiz(i)}
                  disabled={quizDone || isDone}
                >
                  {opt}
                </button>
              ))}
              </div>
            </div>
          </Callout>
        ) : null}

        {allEngaged && !isDone ? (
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

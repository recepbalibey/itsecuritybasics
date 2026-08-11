import { useState } from 'react'
import { ArrowRight, Send, Check, Eye } from 'lucide-react'
import { LabFrame, Callout, RuleLine } from '../components/LabFrame'
import { Button } from '../../../design-system/Button'
import { Status } from '../../../design-system/Status'
import { EventLog, type LogEntry } from '../../../design-system/EventLog'
import { useClass2Copy } from '../copy'
import { useI18n } from '../../../i18n'

interface KeyExchangeLabProps {
  num: number
  isDone: boolean
  onComplete: () => void
}

type FlowNode = 'alice' | 'eve' | 'bob'

const MITM_STEPS: { node: FlowNode; seg: 'ae' | 'eb' | 'ea' | null }[] = [
  { node: 'alice', seg: null },
  { node: 'eve', seg: 'ae' },
  { node: 'eve', seg: 'ea' },
  { node: 'alice', seg: 'ea' },
  { node: 'eve', seg: 'ae' },
  { node: 'eve', seg: 'ae' },
  { node: 'bob', seg: 'eb' },
]

export function KeyExchangeLab({ num, isDone, onComplete }: KeyExchangeLabProps) {
  const { t } = useI18n()
  const { labs } = useClass2Copy()
  const lab = labs[num - 1]

  const [sent, setSent] = useState(false)
  const [mitm, setMitm] = useState(0)
  const [mitmDone, setMitmDone] = useState(false)
  const [answer, setAnswer] = useState<number | null>(null)
  const [logs, setLogs] = useState<LogEntry[]>([])

  const correct = 1

  const sendKey = () => {
    setSent(true)
    setLogs([
      { time: 't0', level: 'info', message: t('c2.kex.naiveAlice') },
      { time: 't1', level: 'warn', message: t('c2.kex.naiveEve') },
      { time: 't2', level: 'alert', message: t('c2.kex.naiveBob') },
    ])
  }

  const nextMitm = () => {
    const next = mitm + 1
    if (next > MITM_STEPS.length) return
    const stepLabel = t(`c2.kex.mitm.${next - 1}`)
    setLogs((prev) => [
      ...prev,
      { time: `m${next}`, level: next <= 5 ? 'warn' : 'info', message: stepLabel },
    ])
    setMitm(next)
    if (next === MITM_STEPS.length) setMitmDone(true)
  }

  const resetFlow = () => {
    setSent(false)
    setMitm(0)
    setMitmDone(false)
    setAnswer(null)
    setLogs([])
  }

  const completeOnce = () => {
    if (mitmDone && answer === correct && !isDone) onComplete()
  }

  const active = mitm > 0 && mitm <= MITM_STEPS.length ? MITM_STEPS[mitm - 1] : null

  return (
    <LabFrame kicker={lab.kicker} title={lab.title} guidance={lab.guidance} completed={isDone}>
      <div className="stack-5">
        <Callout label={t('c2.kex.problemTitle')}>
          <p className="muted">{t('c2.kex.problemBody')}</p>
        </Callout>

        <Callout tone="neutral" label="How to complete">
          <p className="muted">Run the key exchange simulation below. Watch Eve steal the key. Then answer the question at the bottom correctly.</p>
        </Callout>

        <div className="c2-flow" aria-label={t('c2.kex.flowLabel')}>
          <div className="c2-flow__nodes">
            <FlowNode name="Alice" role={t('c2.kex.roleAlice')} active={active?.node === 'alice'} />
            <FlowNode name="Eve" role={t('c2.kex.roleEve')} active={active?.node === 'eve'} warn />
            <FlowNode name="Bob" role={t('c2.kex.roleBob')} active={active?.node === 'bob'} />
          </div>
          <div className="c2-flow__links" aria-hidden>
            <span className={`c2-flow__link${active?.seg === 'ae' || active?.seg === 'ea' ? ' is-hot' : ''}`} />
            <span className={`c2-flow__link${active?.seg === 'eb' ? ' is-hot' : ''}`} />
          </div>
        </div>

        <EventLog entries={logs} emptyLabel={t('c2.kex.logEmpty')} />

        {!sent ? (
          <div className="row">
            <Button onClick={sendKey}>
              <Send size={16} strokeWidth={1.75} aria-hidden />
              {t('c2.kex.sendKey')}
            </Button>
          </div>
        ) : (
          <div className="stack-3">
            <Callout tone="neutral" label={t('c2.kex.failureLabel')}>
              <p className="muted">{t('c2.kex.failureBody')}</p>
            </Callout>

            <div className="row">
              <Button onClick={nextMitm} disabled={mitmDone}>
                {t('c2.kex.mitmNext')}
              </Button>
              <Button variant="ghost" onClick={resetFlow}>
                {t('c2.common.reset')}
              </Button>
            </div>

            {active ? (
              <div className="c2-panel">
                <span className="text-label">{t('c2.kex.stepLabel', { step: mitm })}</span>
                <p className="muted">{t(`c2.kex.mitm.${mitm - 1}`)}</p>
              </div>
            ) : null}
          </div>
        )}

        {mitmDone ? (
          <div className="c2-quiz">
            <span className="text-label">{t('c2.kex.askTitle')}</span>
            <p className="muted">{t('c2.kex.askLead')}</p>
            <div className="c2-options">
              {[0, 1, 2, 3].map((o) => (
                <button
                  key={o}
                  type="button"
                  className={`c2-options__btn${answer === o ? (o === correct ? ' is-correct' : ' is-wrong') : ''}`}
                  onClick={() => {
                    setAnswer(o)
                    if (o === correct) completeOnce()
                  }}
                  aria-pressed={answer === o}
                >
                  <span aria-hidden className="c2-options__mark">
                    {answer === o ? (o === correct ? <Check size={14} strokeWidth={2} /> : '✕') : null}
                  </span>
                  {t(`c2.kex.answers.${o}`)}
                </button>
              ))}
            </div>
            {answer !== null ? (
              <Callout tone={answer === correct ? 'neutral' : 'accent'} label={t('c2.kex.explainTitle')}>
                <p className="muted">{t('c2.kex.explainBody')}</p>
              </Callout>
            ) : null}
            {answer === correct ? (
              <div className="c2-result">
                <Status tone="accent" icon="check">{t('c2.kex.sectionDone')}</Status>
              </div>
            ) : null}
            {answer === correct ? (
              <div className="row">
                <Button onClick={completeOnce}>
                  {t('common.continue')}
                  <ArrowRight size={16} strokeWidth={1.75} aria-hidden />
                </Button>
              </div>
            ) : null}
          </div>
        ) : null}

        <RuleLine>{t('c2.kex.point')}</RuleLine>
      </div>
    </LabFrame>
  )
}

function FlowNode({ name, role, active, warn }: { name: string; role: string; active: boolean; warn?: boolean }) {
  return (
    <div className={`c2-flow__node${active ? ' is-active' : ''}${warn ? ' is-warn' : ''}`}>
      <span aria-hidden className="c2-flow__avatar">
        {active ? <Eye size={16} strokeWidth={1.5} /> : name[0]}
      </span>
      <span className="c2-flow__name">{name}</span>
      <span className="c2-flow__role muted">{role}</span>
    </div>
  )
}
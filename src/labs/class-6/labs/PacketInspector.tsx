import { useState } from 'react'
import { ArrowRight, Search } from 'lucide-react'
import { LabFrame, Callout } from '../components/LabFrame'
import { Button } from '../../../design-system/Button'
import { Status } from '../../../design-system/Status'
import { useClass6Copy } from '../copy'
import { useI18n } from '../../../i18n'
import { PACKET_SCENARIOS, PORT_QUESTIONS } from '../data'
import type { Lab6Action, Lab6State } from '../types'

interface Props {
  num: number
  isDone: boolean
  state: Lab6State
  dispatch: (a: Lab6Action) => void
  onComplete: () => void
}

export function PacketInspector({ num, isDone, dispatch, onComplete }: Props) {
  const { t } = useI18n()
  const { labs } = useClass6Copy()
  const lab = labs[num - 1]

  const [packetIndex, setPacketIndex] = useState(0)
  const [selectedService, setSelectedService] = useState<string | null>(null)
  const [answered, setAnswered] = useState<Set<number>>(new Set())
  const [phase, setPhase] = useState<'packets' | 'why'>('packets')

  const packet = PACKET_SCENARIOS[packetIndex]
  const serviceOptions = [...new Set(PORT_QUESTIONS.map((q) => q.answer))]
  const currentPortQuestion = PORT_QUESTIONS.find((q) => q.port === packet.destinationPort)
  const correctService = currentPortQuestion ? currentPortQuestion.answer : null
  const isCorrect = selectedService === correctService && correctService !== null
  const answeredCount = answered.size
  const hasAnswered = answered.has(packetIndex)

  const canContinue = answeredCount >= 3 && phase === 'why' && !isDone

  const handleNext = () => {
    if (selectedService && correctService) {
      const ok = selectedService === correctService
      dispatch({ type: 'ADD_PACKET', ok })
      setAnswered((prev) => new Set(prev).add(packetIndex))
    }
    if (packetIndex < PACKET_SCENARIOS.length - 1) {
      setPacketIndex(packetIndex + 1)
      setSelectedService(null)
    } else {
      setPhase('why')
    }
  }

  if (phase === 'why') {
    return (
      <LabFrame kicker={lab.kicker} title={lab.title} guidance={lab.guidance} completed={isDone}>
        <div className="stack-5">
          <Callout label={t('c6.packets.whyTitle')}>
            <p className="muted">{t('c6.packets.whyBody')}</p>
          </Callout>

          <Status tone="accent" icon="check">
            {t('c6.packets.classifiedCount', { n: answeredCount })}
          </Status>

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

  return (
    <LabFrame kicker={lab.kicker} title={lab.title} guidance={lab.guidance} completed={isDone}>
      <div className="stack-5">
        <Callout label={t('c6.packets.lead')}>
          <p className="muted">{t('c6.packets.desc')}</p>
        </Callout>

        <div className="c6-packet">
          <div className="c6-packet__head">
            <Search size={16} strokeWidth={1.5} aria-hidden />
            <span className="text-label">
              {t('c6.packets.scenarioLabel')} {packetIndex + 1}/{PACKET_SCENARIOS.length}
            </span>
          </div>
          <div className="c6-packet__fields">
            <div className="c6-packet__field">
              <span className="text-label muted">{t('c6.packets.field.sourceIP')}</span>
              <span className="mono">{packet.sourceIP}</span>
            </div>
            <div className="c6-packet__field">
              <span className="text-label muted">{t('c6.packets.field.destIP')}</span>
              <span className="mono">{packet.destinationIP}</span>
            </div>
            <div className="c6-packet__field">
              <span className="text-label muted">{t('c6.packets.field.protocol')}</span>
              <span className="mono">{packet.protocol}</span>
            </div>
            <div className="c6-packet__field">
              <span className="text-label muted">{t('c6.packets.field.sourcePort')}</span>
              <span className="mono">{packet.sourcePort}</span>
            </div>
            <div className="c6-packet__field">
              <span className="text-label muted">{t('c6.packets.field.destPort')}</span>
              <span className="mono">{packet.destinationPort}</span>
            </div>
            <div className="c6-packet__field">
              <span className="text-label muted">{t('c6.packets.field.direction')}</span>
              <span className="row">
                <span className={'tag' + (packet.direction === 'INBOUND' ? ' tag--neutral' : ' tag--accent')}>{packet.direction}</span>
              </span>
            </div>
          </div>
        </div>

        <Callout label={t('c6.packets.pickService')}>
          <p className="muted">{t('c6.packets.servicePrompt', { port: packet.destinationPort })}</p>
          <p className="muted" style={{ fontSize: 11, marginTop: 2 }}>Port {packet.destinationPort} ({packet.protocol})</p>
          <div className="c6-packet__services">
            {serviceOptions.map((svc) => (
              <button
                key={svc}
                type="button"
                className={'c6-packet__svc-pill'
                  + (hasAnswered && svc === correctService ? ' is-correct' : '')
                  + (hasAnswered && selectedService === svc && svc !== correctService ? ' is-wrong' : '')
                  + (!hasAnswered && selectedService === svc ? ' is-selected' : '')}
                onClick={() => { if (!hasAnswered) setSelectedService(svc) }}
                disabled={hasAnswered}
              >
                {svc}
              </button>
            ))}
          </div>
        </Callout>

        {selectedService ? (
          <Status tone={isCorrect ? 'accent' : 'neutral'} icon={isCorrect ? 'check' : 'info'}>
            {isCorrect
              ? `Correct, port ${packet.destinationPort} is typically ${correctService}.`
              : `That is not the service usually found on port ${packet.destinationPort}.`}
          </Status>
        ) : null}

        <div className="row">
          <span className="muted">{t('c6.packets.progress', { n: answeredCount, total: PACKET_SCENARIOS.length })}</span>
          {PACKET_SCENARIOS.map((_, i) => (
            <span key={i} className={answered.has(i) ? 'c6-packet-done' : ''} style={{ opacity: answered.has(i) ? 1 : .3, fontSize: 11 }}>{i + 1}</span>
          ))}
        </div>

        {selectedService ? (
          <div className="row">
            <Button onClick={handleNext}>
              {packetIndex < PACKET_SCENARIOS.length - 1 ? t('c6.packets.nextPacket') : t('c6.packets.seeWhy')}
              <ArrowRight size={16} strokeWidth={1.75} aria-hidden />
            </Button>
          </div>
        ) : null}
      </div>
    </LabFrame>
  )
}

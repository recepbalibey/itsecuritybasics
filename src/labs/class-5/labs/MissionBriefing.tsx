import { ArrowRight, ShieldCheck } from 'lucide-react'
import { LabFrame, Callout, SimBadge } from '../components/LabFrame'
import { Button } from '../../../design-system/Button'
import { useClass5Copy } from '../copy'
import { useI18n } from '../../../i18n'
import { TIMELINE } from '../data'

interface Props {
  num: number
  onComplete: () => void
}

export function MissionBriefing({ num, onComplete }: Props) {
  const { t } = useI18n()
  const { labs } = useClass5Copy()
  const lab = labs[num - 1]

  return (
    <LabFrame kicker={lab.kicker} title={lab.title} guidance={lab.guidance}>
      <div className="stack-5">
        <div className="c2-heroq">
          <ShieldCheck size={20} strokeWidth={1.5} aria-hidden />
          <h3 className="text-section">{t('c5.mission.question')}</h3>
        </div>

        <p className="muted">{t('c5.mission.lead')}</p>

        <Callout label={t('c5.mission.incidentTitle')}>
          <p className="muted">{t('c5.mission.incidentLead')}</p>
        </Callout>

        <Callout label={t('c5.mission.timelineLabel')}>
          <div className="stack-2">
            {TIMELINE.map((event, i) => (
              <div
                key={i}
                className={`c5-timeline__row${event.suspicious ? ' is-suspicious' : ''}`}
              >
                <span className="c5-timeline__time">{event.time}</span>
                <span className="c5-timeline__event">{event.event}</span>
              </div>
            ))}
          </div>
        </Callout>

        <Callout tone="neutral" label=" ">
          <div className="row">
            <SimBadge />
            <span className="muted">{t('c5.mission.simBody')}</span>
          </div>
        </Callout>

        <div className="row">
          <Button onClick={onComplete}>
            {t('c5.mission.startBtn')}
            <ArrowRight size={16} strokeWidth={1.75} aria-hidden />
          </Button>
        </div>
      </div>
    </LabFrame>
  )
}

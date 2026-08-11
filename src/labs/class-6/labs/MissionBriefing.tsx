import { ArrowRight, Shield, ArrowDown } from 'lucide-react'
import { LabFrame, Callout, SimBadge } from '../components/LabFrame'
import { Button } from '../../../design-system/Button'
import { useClass6Copy } from '../copy'
import { useI18n } from '../../../i18n'

const CHAIN_STEPS = [0, 1, 2, 3, 4, 5, 6]

interface Props {
  num: number
  onComplete: () => void
}

export function MissionBriefing({ num, onComplete }: Props) {
  const { t } = useI18n()
  const { labs } = useClass6Copy()
  const lab = labs[num - 1]

  return (
    <LabFrame kicker={lab.kicker} title={lab.title} guidance={lab.guidance}>
      <div className="stack-5">
        <div className="c2-heroq">
          <Shield size={20} strokeWidth={1.5} aria-hidden />
          <h3 className="text-section">{t('c6.mission.question')}</h3>
        </div>

        <p className="muted">{t('c6.mission.lead')}</p>

        <div className="c6-mission__topology">
          <div className="c6-mission__zone c6-mission__zone--internet">
            <span className="text-label">Internet</span>
          </div>
          <ArrowDown size={20} strokeWidth={1.5} aria-hidden className="c6-mission__arrow" />
          <div className="c6-mission__zone c6-mission__zone--firewall">
            <span className="text-label">Firewall</span>
          </div>
          <ArrowDown size={20} strokeWidth={1.5} aria-hidden className="c6-mission__arrow" />
          <div className="c6-mission__zone c6-mission__zone--internal">
            <span className="text-label">{t('c6.mission.internalLabel')}</span>
          </div>
        </div>

        <Callout label={t('c6.mission.chainLead')}>
          <p className="muted">{t('c6.mission.chainNote')}</p>
          <div className="stack-2">
            {CHAIN_STEPS.map((i) => (
              <div key={i} className="c6-mission__chain-row">
                <span className="c6-mission__chain-num">{i + 1}</span>
                <span className="muted">{t('c6.mission.chain.' + i)}</span>
              </div>
            ))}
          </div>
        </Callout>

        <Callout tone="neutral" label=" ">
          <div className="row">
            <SimBadge />
            <span className="muted">{t('c6.mission.simBody')}</span>
          </div>
        </Callout>

        <div className="row">
          <Button onClick={onComplete}>
            {t('c6.mission.startBtn')}
            <ArrowRight size={16} strokeWidth={1.75} aria-hidden />
          </Button>
        </div>
      </div>
    </LabFrame>
  )
}

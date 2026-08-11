import { ArrowRight, ShieldCheck } from 'lucide-react'
import { LabFrame, Callout, RuleLine, SimBadge } from '../components/LabFrame'
import { C3Expand } from '../components/Expand'
import { Button } from '../../../design-system/Button'
import { useClass3Copy } from '../copy'
import { useI18n } from '../../../i18n'

interface MissionBriefingProps {
  num: number
  onComplete: () => void
}

export function MissionBriefing({ num, onComplete }: MissionBriefingProps) {
  const { t } = useI18n()
  const { labs } = useClass3Copy()
  const lab = labs[num - 1]

  return (
    <LabFrame kicker={lab.kicker} title={lab.title} guidance={lab.guidance}>
      <div className="stack-5">
        <div className="c2-heroq">
          <ShieldCheck size={20} strokeWidth={1.5} aria-hidden />
          <h3 className="text-section">{t('c3.mission.question')}</h3>
        </div>

        <p className="muted">{t('c3.mission.lead')}</p>

        <C3Expand label={t('c3.mission.learnLabel')} defaultOpen>
          <div className="stack-2">
            <p className="muted">{t('c3.mission.learnBody')}</p>
            <ul className="c2-list">
              {[0, 1, 2, 3, 4].map((i) => (
                <li key={i} className="c2-list__item">
                  {t(`c3.mission.learnItems.${i}`)}
                </li>
              ))}
            </ul>
          </div>
        </C3Expand>

        <C3Expand label={t('c3.mission.knowLabel')}>
          <p className="muted">{t('c3.mission.knowBody')}</p>
        </C3Expand>

        <C3Expand label={t('c3.mission.missionLabel')}>
          <p className="muted">{t('c3.mission.missionBody')}</p>
        </C3Expand>

        <Callout label={t('c3.mission.chainLabel')}>
          <p className="muted">{t('c3.mission.chainLead')}</p>
          <ol className="c2-chain">
            {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <li key={i} className="c2-chain__item">
                <span aria-hidden className="c2-chain__dot" />
                <span className="muted">{t(`c3.mission.chain.${i}`)}</span>
              </li>
            ))}
          </ol>
          <RuleLine>{t('c3.mission.chainNote')}</RuleLine>
        </Callout>

        <Callout tone="neutral" label=" ">
          <div className="row">
            <SimBadge />
            <span className="muted">{t('c3.mission.simBody')}</span>
          </div>
        </Callout>

        <div className="row">
          <Button onClick={onComplete}>
            {t('common.continue')}
            <ArrowRight size={16} strokeWidth={1.75} aria-hidden />
          </Button>
        </div>
      </div>
    </LabFrame>
  )
}
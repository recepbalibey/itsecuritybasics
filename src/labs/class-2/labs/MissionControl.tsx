import { ArrowRight, ShieldCheck } from 'lucide-react'
import { LabFrame, Callout, RuleLine } from '../components/LabFrame'
import { C2Expand } from '../components/Expand'
import { Button } from '../../../design-system/Button'
import { useClass2Copy } from '../copy'
import { useI18n } from '../../../i18n'

interface MissionControlProps {
  num: number
  onComplete: () => void
}

export function MissionControl({ num, onComplete }: MissionControlProps) {
  const { t } = useI18n()
  const { labs } = useClass2Copy()
  const lab = labs[num - 1]

  return (
    <LabFrame kicker={lab.kicker} title={lab.title} guidance={lab.guidance}>
      <div className="c2-mission">
        <div className="c2-heroq">
          <ShieldCheck size={20} strokeWidth={1.5} aria-hidden />
          <h3 className="text-section">{t('c2.mission.question')}</h3>
        </div>

        <p className="muted">{t('c2.mission.lead')}</p>

        <C2Expand label={t('c2.mission.learnLabel')} defaultOpen>
          <div className="stack-2">
            <p className="muted">{t('c2.mission.learnBody')}</p>
            <ul className="c2-list">
              {t('c2.mission.learnItems.0') && [0, 1, 2, 3, 4].map((i) => (
                <li key={i} className="c2-list__item">
                  {t(`c2.mission.learnItems.${i}`)}
                </li>
              ))}
            </ul>
          </div>
        </C2Expand>

        <C2Expand label={t('c2.mission.knowLabel')}>
          <p className="muted">{t('c2.mission.knowBody')}</p>
        </C2Expand>

        <C2Expand label={t('c2.mission.missionLabel')}>
          <p className="muted">{t('c2.mission.missionBody')}</p>
        </C2Expand>

        <Callout label={t('c2.mission.chainLabel')}>
          <p className="muted">{t('c2.mission.chainLead')}</p>
          <ol className="c2-chain">
            {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <li key={i} className="c2-chain__item">
                <span aria-hidden className="c2-chain__dot" />
                <span className="muted">{t(`c2.mission.chain.${i}`)}</span>
              </li>
            ))}
          </ol>
          <RuleLine>{t('c2.mission.chainNote')}</RuleLine>
        </Callout>
      </div>

      <div className="row">
        <Button onClick={onComplete}>
          {t('common.continue')}
          <ArrowRight size={16} strokeWidth={1.75} aria-hidden />
        </Button>
      </div>
    </LabFrame>
  )
}
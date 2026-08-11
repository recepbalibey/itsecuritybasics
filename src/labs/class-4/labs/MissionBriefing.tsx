import { useState } from 'react'
import { ArrowRight, ShieldCheck, CircleDot } from 'lucide-react'
import { LabFrame, Callout, SimBadge } from '../components/LabFrame'
import { Button } from '../../../design-system/Button'
import { useClass4Copy } from '../copy'
import { useI18n } from '../../../i18n'

interface Props {
  num: number
  onComplete: () => void
}

const TERMS = ['identification', 'authentication', 'authorization'] as const

export function MissionBriefing({ num, onComplete }: Props) {
  const { t } = useI18n()
  const { labs } = useClass4Copy()
  const lab = labs[num - 1]
  const [open, setOpen] = useState<string | null>(null)

  return (
    <LabFrame kicker={lab.kicker} title={lab.title} guidance={lab.guidance}>
      <div className="stack-5">
        <div className="c2-heroq">
          <ShieldCheck size={20} strokeWidth={1.5} aria-hidden />
          <h3 className="text-section">{t('c4.mission.question')}</h3>
        </div>

        <p className="muted">{t('c4.mission.lead')}</p>

        <Callout label={t('c4.briefing.threeWords')}>
          <p className="muted">{t('c4.briefing.threeLead')}</p>
          <div className="stack-2">
            {TERMS.map((term) => (
              <div
                key={term}
                className={`c4-card${open === term ? ' is-open' : ''}`}
                role="button"
                tabIndex={0}
                onClick={() => setOpen(open === term ? null : term)}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setOpen(open === term ? null : term) }}
              >
                <div className="c4-card__head">
                  <CircleDot size={14} strokeWidth={1.75} aria-hidden />
                  <span className="text-label">{t(`c4.mission.defs.${term}.title`)}</span>
                </div>
                {open === term ? (
                  <div className="c4-card__body">
                    <p className="muted">{t(`c4.mission.defs.${term}.body`)}</p>
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        </Callout>

        <Callout label={t('c4.mission.chainLabel')}>
          <p className="muted">{t('c4.mission.chainLead')}</p>
          <ol className="c2-chain">
            {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
              <li key={i} className="c2-chain__item">
                <span aria-hidden className="c2-chain__dot" />
                <span className="muted">{t(`c4.mission.chain.${i}`)}</span>
              </li>
            ))}
          </ol>
          <p className="muted">{t('c4.mission.chainNote')}</p>
        </Callout>

        <Callout tone="neutral" label=" ">
          <div className="row">
            <SimBadge />
            <span className="muted">{t('c4.mission.simBody')}</span>
          </div>
        </Callout>

        <div className="row">
          <Button onClick={onComplete}>
            {t('c4.common.continue')}
            <ArrowRight size={16} strokeWidth={1.75} aria-hidden />
          </Button>
        </div>
      </div>
    </LabFrame>
  )
}
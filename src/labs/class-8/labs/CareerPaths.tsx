import { useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { LabFrame, Callout } from '../components/LabFrame'
import { Button } from '../../../design-system/Button'
import { useClass8Copy } from '../copy'
import { useI18n } from '../../../i18n'
import { CAREER_PATHS, ROLES } from '../data'

interface Props {
  num: number
  isDone: boolean
  onComplete: () => void
}

export function CareerPaths({ num, isDone, onComplete }: Props) {
  const { t } = useI18n()
  const { labs } = useClass8Copy()
  const lab = labs[num - 1]

  const [expanded, setExpanded] = useState<number | null>(null)

  const getRoleName = (id: string) => {
    const role = ROLES.find((r) => r.id === id)
    return role ? role.name : id
  }

  return (
    <LabFrame kicker={lab.kicker} title={lab.title} guidance={lab.guidance} completed={isDone}>
      <div className="stack-5">
        <Callout label={t('c8.paths.lead')}>
          <p className="muted">{t('c8.paths.desc')}</p>
        </Callout>

        <div className="c8-path">
          {CAREER_PATHS.map((path, i) => (
            <div
              key={i}
              className="c8-path__arrow"
              onClick={() => setExpanded(expanded === i ? null : i)}
            >
              <span className="c8-path__from">{getRoleName(path.from)}</span>
              <ArrowRight size={16} strokeWidth={1.5} aria-hidden />
              <span className="c8-path__to">{path.to}</span>
              {expanded === i && (
                <div className="c8-path__skills">
                  {path.skills.join(' / ')}
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="row">
          <Button onClick={onComplete} disabled={isDone}>
            {t('c8.common.continue')}
            <ArrowRight size={16} strokeWidth={1.75} aria-hidden />
          </Button>
        </div>
      </div>
    </LabFrame>
  )
}

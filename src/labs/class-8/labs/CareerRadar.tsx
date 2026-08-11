import { useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { LabFrame, Callout } from '../components/LabFrame'
import { Button } from '../../../design-system/Button'
import { useClass8Copy } from '../copy'
import { useI18n } from '../../../i18n'
import type { Lab8Action, Lab8State } from '../types'

interface Props {
  num: number
  state: Lab8State
  dispatch: (a: Lab8Action) => void
  onComplete: () => void
}

const ZONES: { id: string; label: string; roles: string[] }[] = [
  { id: 'defend', label: 'DEFEND', roles: ['SOC', 'IR', 'Forensics'] },
  { id: 'offensive', label: 'OFFENSIVE', roles: ['Vuln Analyst', 'Pentester'] },
  { id: 'design', label: 'DESIGN', roles: ['Security Architect'] },
  { id: 'govern', label: 'GOVERN', roles: ['GRC'] },
  { id: 'lead', label: 'LEAD', roles: ['CISO'] },
]

export function CareerRadar({ num, onComplete }: Props) {
  const { t } = useI18n()
  const { labs } = useClass8Copy()
  const lab = labs[num - 1]

  const [selected, setSelected] = useState<string | null>(null)

  return (
    <LabFrame kicker={lab.kicker} title={lab.title} guidance={lab.guidance}>
      <div className="stack-5">
        <Callout label={t('c8.radar.lead')}>
          <p className="muted">{t('c8.radar.desc')}</p>
        </Callout>

        <div className="c8-radar">
          <div className="c8-radar__map">
            {ZONES.map((zone) => (
              <div
                key={zone.id}
                className={'c8-radar__zone' + (selected === zone.id ? ' is-selected' : '')}
                onClick={() => setSelected(selected === zone.id ? null : zone.id)}
              >
                <h4>{t(`c8.labs.radar.zones.${zone.id}`)}</h4>
                <div className="c8-radar__roles">
                  {zone.roles.map((role) => (
                    <span
                      key={role}
                      className={'c8-radar__role' + (selected === zone.id ? ' is-highlight' : '')}
                    >
                      {t(`c8.labs.radar.roleNames.${role.toLowerCase().replace(/\s+/g, '-')}`)}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="row">
          <Button onClick={onComplete}>
            {t('c8.labs.radar.continueBtn')}
            <ArrowRight size={16} strokeWidth={1.75} aria-hidden />
          </Button>
        </div>
      </div>
    </LabFrame>
  )
}

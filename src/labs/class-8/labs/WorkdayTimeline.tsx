import { useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { LabFrame, Callout } from '../components/LabFrame'
import { Button } from '../../../design-system/Button'
import { useClass8Copy } from '../copy'
import { useI18n } from '../../../i18n'
import { ROLES } from '../data'

interface Props {
  num: number
  isDone: boolean
  onComplete: () => void
}

export function WorkdayTimeline({ num, isDone, onComplete }: Props) {
  const { t } = useI18n()
  const { labs } = useClass8Copy()
  const lab = labs[num - 1]

  const [roleId, setRoleId] = useState<string>('')

  const selectedRole = ROLES.find((r) => r.id === roleId)

  return (
    <LabFrame kicker={lab.kicker} title={lab.title} guidance={lab.guidance} completed={isDone}>
      <div className="stack-5">
        <Callout label={t('c8.workday.lead')}>
          <p className="muted">{t('c8.workday.desc')}</p>
        </Callout>

        <div className="c4-modes">
          <select
            value={roleId}
            onChange={(e) => setRoleId(e.target.value)}
            className="c4-modes__select"
          >
            <option value="">{t('c8.workday.selectPlaceholder')}</option>
            {ROLES.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>
        </div>

        {selectedRole ? (
          <>
            <h4>{selectedRole.name}</h4>
            <div className="c8-workday">
              {selectedRole.workday.map((entry, i) => (
                <div key={i} className="c8-workday__row">
                  <span className="c8-workday__time">{entry.time}</span>
                  <span className="c8-workday__event">{entry.event}</span>
                </div>
              ))}
            </div>

            <div className="row">
              <Button variant="secondary" onClick={() => setRoleId('')}>
                {t('c8.workday.selectAnother')}
              </Button>
            </div>
          </>
        ) : null}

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

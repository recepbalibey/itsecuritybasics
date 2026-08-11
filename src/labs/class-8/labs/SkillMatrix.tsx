import { useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { LabFrame, Callout } from '../components/LabFrame'
import { Button } from '../../../design-system/Button'
import { useClass8Copy } from '../copy'
import { useI18n } from '../../../i18n'
import { SKILL_MATRIX } from '../data'
import type { RoleId, SkillLevel } from '../data'

interface Props {
  num: number
  isDone: boolean
  onComplete: () => void
}

const COLUMNS: { id: RoleId; code: string }[] = [
  { id: 'soc-analyst', code: 'SOC' },
  { id: 'vulnerability-analyst', code: 'VA' },
  { id: 'penetration-tester', code: 'PT' },
  { id: 'incident-responder', code: 'IR' },
  { id: 'digital-forensics', code: 'DF' },
  { id: 'grc-specialist', code: 'GRC' },
  { id: 'security-architect', code: 'SA' },
  { id: 'ciso', code: 'CISO' },
]

function levelLabel(level: SkillLevel | undefined): string {
  if (!level) return ''
  const map: Record<SkillLevel, string> = {
    foundation: 'foundation',
    working: 'working',
    strong: 'strong',
    advanced: 'advanced',
  }
  return map[level]
}

function levelClass(level: SkillLevel | undefined): string {
  if (!level) return ''
  return `c8-skill__lvl ${level}`
}

export function SkillMatrix({ num, isDone, onComplete }: Props) {
  const { t } = useI18n()
  const { labs } = useClass8Copy()
  const lab = labs[num - 1]

  const [selected, setSelected] = useState<{ skill: string; role: RoleId; explanation: string } | null>(null)

  return (
    <LabFrame kicker={lab.kicker} title={lab.title} guidance={lab.guidance} completed={isDone}>
      <div className="stack-5">
        <Callout label={t('c8.skills.lead')}>
          <p className="muted">{t('c8.skills.desc')}</p>
        </Callout>

        <div className="c8-skill-matrix">
          <table className="c8-skill-matrix__table">
            <thead>
              <tr>
                <th>{t('c8.skills.skillCol')}</th>
                {COLUMNS.map((col) => (
                  <th key={col.id}>{col.code}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {SKILL_MATRIX.map((entry) => (
                <tr key={entry.skill}>
                  <td>{entry.skill}</td>
                  {COLUMNS.map((col) => {
                    const level = entry.roleLevels[col.id]
                    const explanation = entry.explanation[col.id]
                    return (
                      <td
                        key={col.id}
                        className={levelClass(level)}
                        onClick={() => {
                          if (explanation) {
                            setSelected({ skill: entry.skill, role: col.id, explanation })
                          }
                        }}
                      >
                        {levelLabel(level)}
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {selected ? (
          <Callout tone="neutral" label={t('c8.skills.explanationTitle')}>
            <p className="muted">
              <strong>{selected.skill}</strong> &mdash; {selected.explanation}
            </p>
          </Callout>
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

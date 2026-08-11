import { useState } from 'react'
import { ArrowRight, Shield, Crosshair, Search, Siren, HardDrive, FileText, Box, Users } from 'lucide-react'
import { LabFrame, Callout } from '../components/LabFrame'
import { Button } from '../../../design-system/Button'
import { useClass8Copy } from '../copy'
import { useI18n } from '../../../i18n'
import { ROLES } from '../data'
import type { Lab8Action, Lab8State } from '../types'

type Section = 'overview' | 'tasks' | 'tools' | 'skills' | 'study' | 'misconception'

const ROLE_ICONS: Record<string, typeof Shield> = {
  'soc-analyst': Siren,
  'vulnerability-analyst': Search,
  'penetration-tester': Crosshair,
  'incident-responder': Siren,
  'digital-forensics': HardDrive,
  'grc-specialist': FileText,
  'security-architect': Box,
  'ciso': Users,
}

const CATEGORY_COLORS: Record<string, string> = {
  defend: 'tag--accent',
  offensive: 'tag--neutral',
  investigate: 'tag--neutral',
  govern: 'tag--neutral',
  design: 'tag--neutral',
  lead: 'tag--accent',
}

interface Props {
  num: number
  isDone: boolean
  state: Lab8State
  dispatch: (a: Lab8Action) => void
  onComplete: () => void
}

export function RoleExplorer({ num, isDone, dispatch, onComplete }: Props) {
  const { t } = useI18n()
  const { labs } = useClass8Copy()
  const lab = labs[num - 1]

  const [roleId, setRoleId] = useState<string>('')
  const [section, setSection] = useState<Section>('overview')
  const [explored, setExplored] = useState<Set<string>>(new Set())

  const selectedRole = ROLES.find((r) => r.id === roleId)

  const handleSelect = (id: string) => {
    setRoleId(id)
    setSection('overview')
    if (!explored.has(id)) {
      const next = new Set(explored)
      next.add(id)
      setExplored(next)
      if (next.size >= 3) {
        ROLES.forEach((r) => {
          if (next.has(r.id)) dispatch({ type: 'ADD_ROLE', role: r.id })
        })
      }
    }
  }

  const handleReset = () => {
    setRoleId('')
    setSection('overview')
  }

  const SECTIONS: Section[] = ['overview', 'tasks', 'tools', 'skills', 'study', 'misconception']

  if (selectedRole) {
    const Icon = ROLE_ICONS[selectedRole.id] || Shield
    return (
      <LabFrame kicker={lab.kicker} title={lab.title} guidance={lab.guidance} completed={isDone}>
        <div className="stack-5">
          <Callout label={t('c8.explore.lead')}>
            <div className="row">
              <Icon size={22} strokeWidth={1.5} aria-hidden style={{ color: 'var(--color-accent-bright)' }} />
              <div>
                <span className="text-section">{selectedRole.name}</span>
                <div className="row" style={{ gap: 6 }}>
                  <span className={`tag ${CATEGORY_COLORS[selectedRole.category] || 'tag--neutral'}`}>{selectedRole.category}</span>
                  <span className="tag tag--neutral">{selectedRole.seniority}</span>
                </div>
              </div>
            </div>
          </Callout>

          <div className="c4-modes">
            {SECTIONS.map((s) => (
              <button key={s} type="button" className={'c4-modes__btn' + (section === s ? ' is-active' : '')} onClick={() => setSection(s)}>
                {t(`c8.explore.sections.${s}`)}
              </button>
            ))}
          </div>

          <div className="c8-profile">
            {section === 'overview' && (
              <>
                <div className="c8-profile__meta">
                  <div className="c8-profile__chip">
                    <h5>{t('c8.explore.question')}</h5>
                    <p className="muted">{selectedRole.primaryQuestion}</p>
                  </div>
                  <div className="c8-profile__chip">
                    <h5>{t('c8.explore.shortDesc')}</h5>
                    <p className="muted">{selectedRole.shortDesc}</p>
                  </div>
                </div>
                <div>
                  <h5>{t('c8.explore.responsibilities')}</h5>
                  <ul className="muted">{selectedRole.responsibilities.map((r, i) => (<li key={i}>{r}</li>))}</ul>
                </div>
              </>
            )}

            {section === 'tasks' && (
              <>
                <div className="c8-profile__chip"><h5>{t('c8.explore.tasks')}</h5><ul className="muted">{selectedRole.typicalTasks.map((task, i) => (<li key={i}>{task}</li>))}</ul></div>
                <div className="c8-profile__chip"><h5>{t('c8.explore.progression')}</h5><ul className="muted">{selectedRole.careerProgression.map((p, i) => (<li key={i}>{p}</li>))}</ul></div>
              </>
            )}

            {section === 'tools' && (
              <div className="c8-profile__chip">
                <h5>{t('c8.explore.toolsTitle')}</h5>
                <div className="c8-radar__roles">{selectedRole.tools.map((tool, i) => (<span key={i} className="c8-radar__role is-highlight">{tool}</span>))}</div>
              </div>
            )}

            {section === 'skills' && (
              <>
                <div className="c8-profile__meta">
                  <div className="c8-profile__chip"><h5>{t('c8.explore.hardSkills')}</h5><ul className="muted">{selectedRole.hardSkills.map((s, i) => (<li key={i}>{s}</li>))}</ul></div>
                  <div className="c8-profile__chip"><h5>{t('c8.explore.softSkills')}</h5><ul className="muted">{selectedRole.softSkills.map((s, i) => (<li key={i}>{s}</li>))}</ul></div>
                </div>
                <div className="c8-profile__chip"><h5>{t('c8.explore.knowledge')}</h5><ul className="muted">{selectedRole.knowledgeAreas.map((k, i) => (<li key={i}>{k}</li>))}</ul></div>
              </>
            )}

            {section === 'study' && (
              <div className="c8-profile__chip"><h5>{t('c8.explore.studyTitle')}</h5><ul className="muted">{selectedRole.universitySubjects.map((subj, i) => (<li key={i}>{subj}</li>))}</ul></div>
            )}

            {section === 'misconception' && (
              <Callout tone="neutral" label={t('c8.explore.misconceptionTitle')}>
                <p className="muted"><strong>{t('c8.explore.misconceptionThink')}</strong> {selectedRole.misconceptions.think}</p>
                <p className="muted"><strong>{t('c8.explore.misconceptionReality')}</strong> {selectedRole.misconceptions.reality}</p>
              </Callout>
            )}
          </div>

          <div className="row">
            <Button variant="secondary" onClick={handleReset}>{t('c8.explore.exploreAnother')}</Button>
            <Button onClick={onComplete} disabled={isDone}>{t('c8.common.continue')}<ArrowRight size={16} strokeWidth={1.75} aria-hidden /></Button>
          </div>
        </div>
      </LabFrame>
    )
  }

  return (
    <LabFrame kicker={lab.kicker} title={lab.title} guidance={lab.guidance} completed={isDone}>
      <div className="stack-5">
        <Callout label={t('c8.explore.lead')}>
          <p className="muted">{t('c8.explore.desc')}</p>
        </Callout>

        <span className="text-label muted">{t('c8.explore.selectPlaceholder')}</span>
        <div className="c8-role-grid">
          {ROLES.map((role) => {
            const Icon = ROLE_ICONS[role.id] || Shield
            return (
              <button
                key={role.id}
                type="button"
                className={'c8-role-card' + (explored.has(role.id) ? ' is-explored' : '')}
                onClick={() => handleSelect(role.id)}
              >
                <div className="c8-role-card__icon">
                  <Icon size={24} strokeWidth={1.5} aria-hidden />
                </div>
                <div className="c8-role-card__body">
                  <span className="text-label">{role.name}</span>
                  <span className="c8-role-card__desc muted">{role.shortDesc.slice(0, 80)}...</span>
                  <div className="row" style={{ gap: 4 }}>
                    <span className={`tag ${CATEGORY_COLORS[role.category] || 'tag--neutral'}`} style={{ fontSize: 10 }}>{role.category}</span>
                    <span className="tag" style={{ fontSize: 10 }}>{role.seniority}</span>
                    {explored.has(role.id) ? <span className="tag tag--accent" style={{ fontSize: 10 }}>✓</span> : null}
                  </div>
                </div>
              </button>
            )
          })}
        </div>
      </div>
    </LabFrame>
  )
}

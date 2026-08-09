import { useState } from 'react'
import { ArrowRight, Globe, Users, Server, FileSearch } from 'lucide-react'
import { StepFrame, Callout } from '../components/StepFrame'
import { Button } from '../../../design-system/Button'
import { useI18n } from '../../../i18n'
import { useLabCopy } from '../copy'

const RECON_IDS = ['website', 'employees', 'services', 'company'] as const

const RECON_ICONS = {
  website: Globe,
  employees: Users,
  services: Server,
  company: FileSearch,
} as const

interface ReconStepProps {
  onContinue: () => void
}

export function ReconStep({ onContinue }: ReconStepProps) {
  const { t } = useI18n()
  const { employees } = useLabCopy()
  const [picked, setPicked] = useState<string[]>([])
  const [revealed, setRevealed] = useState<string | null>(null)

  const pick = (id: string) => {
    setPicked((prev) => (prev.includes(id) ? prev : [...prev, id]))
    setRevealed(id)
  }

  return (
    <StepFrame
      kicker={t('steps.recon.kicker')}
      phase="attacker"
      title={t('steps.recon.title')}
      guidance={t('steps.recon.guidance')}
      footer={
        <div className="step-footer">
          <Button onClick={onContinue} disabled={picked.length < 2}>
            {t('common.continue')}
            <ArrowRight size={16} strokeWidth={1.75} aria-hidden />
          </Button>
          <span className="muted" style={{ fontSize: 'var(--text-label)' }}>
            {t('steps.recon.continueHint')}
          </span>
        </div>
      }
    >
      <div className="recon">
        <div className="recon__intel panel panel--inset">
          <span className="text-label muted">{t('steps.recon.intelTitle')}</span>
          <div className="recon__facts">
            <div className="recon__fact">
              <span className="text-label faint">{t('steps.recon.website')}</span>
              <span className="text-mono">www.novatech.example</span>
            </div>
            <div className="recon__fact">
              <span className="text-label faint">{t('steps.recon.employees')}</span>
              <span className="text-mono">{employees.map((e) => e.name.split(' ')[0]).join(' · ')}</span>
            </div>
            <div className="recon__fact">
              <span className="text-label faint">{t('steps.recon.support')}</span>
              <span className="text-mono">support@novatech.example</span>
            </div>
            <div className="recon__fact">
              <span className="text-label faint">{t('steps.recon.technology')}</span>
              <span className="text-mono">{t('steps.recon.techValue')}</span>
            </div>
          </div>
        </div>

        <div className="recon__actions">
          <span className="text-label muted">{t('steps.recon.choose')}</span>
          <div className="recon__grid">
            {RECON_IDS.map((id) => {
              const Icon = RECON_ICONS[id]
              const isOn = picked.includes(id)
              return (
                <button
                  key={id}
                  type="button"
                  className={`recon__action${isOn ? ' is-on' : ''}`}
                  onClick={() => pick(id)}
                  aria-pressed={isOn}
                >
                  <Icon size={18} strokeWidth={1.5} aria-hidden />
                  <span className="recon__action-label">{t(`steps.recon.actions.${id}.label`)}</span>
                  {isOn ? <span className="tag tag--accent">{t('steps.recon.investigated')}</span> : <span className="tag">{t('steps.recon.notYet')}</span>}
                </button>
              )
            })}
          </div>
        </div>

        {revealed ? (
          <Callout label={t('steps.recon.gathered')}>
            <p>{t(`steps.recon.actions.${revealed}.reveal`)}</p>
            <p className="muted">{t('steps.recon.whereNote')}</p>
          </Callout>
        ) : null}
      </div>
    </StepFrame>
  )
}
import { Shield, Play } from 'lucide-react'
import { DefenseBuilder } from '../components/DefenseBuilder'
import { StepFrame, Callout } from '../components/StepFrame'
import { Button } from '../../../design-system/Button'
import { Status } from '../../../design-system/Status'
import { useI18n } from '../../../i18n'
import type { ControlId } from '../types'

interface DefendStepProps {
  enabled: ControlId[]
  onToggle: (id: ControlId) => void
  onReset: () => void
  onRun: () => void
}

export function DefendStep({ enabled, onToggle, onReset, onRun }: DefendStepProps) {
  const { t } = useI18n()
  return (
    <StepFrame
      kicker={t('steps.defend.kicker')}
      phase="defender"
      title={t('steps.defend.title')}
      guidance={t('steps.defend.guidance')}
      footer={
        <div className="row step-footer">
          <Button onClick={onRun}>
            <Play size={15} strokeWidth={1.75} aria-hidden />
            {t('common.runAttack')}
          </Button>
          <Button variant="ghost" onClick={onReset} disabled={enabled.length === 0}>
            {t('common.resetSelection')}
          </Button>
        </div>
      }
    >
      <div className="stack-4">
        <div className="defense-intro panel panel--inset">
          <Shield size={18} strokeWidth={1.5} aria-hidden className="accent-text" />
          <div className="stack-2">
            <p>
              <strong>{t('steps.defend.costNote')}</strong>
            </p>
            <p className="muted">{t('steps.defend.comboNote')}</p>
          </div>
        </div>
        <Callout label={t('steps.defend.depthCallout')} tone="neutral">
          <div className="stack-2">
            <p className="muted">{t('steps.defend.depthNote')}</p>
            <div className="row" style={{ flexWrap: 'wrap' }}>
              <Status tone="accent">{t('labData.placements.email')}</Status>
              <span className="faint">→</span>
              <Status tone="accent">{t('labData.placements.employee')}</Status>
              <span className="faint">→</span>
              <Status tone="accent">{t('labData.placements.network')}</Status>
              <span className="faint">→</span>
              <Status tone="accent">{t('labData.placements.database')}</Status>
            </div>
          </div>
        </Callout>
        <DefenseBuilder enabled={enabled} onToggle={onToggle} onReset={onReset} />
      </div>
    </StepFrame>
  )
}
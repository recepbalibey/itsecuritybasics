import { ArrowRight, CircleCheck } from 'lucide-react'
import { StepFrame } from '../components/StepFrame'
import { Button } from '../../../design-system/Button'
import { useI18n } from '../../../i18n'

interface CompleteStepProps {
  score: number
  onContinue: () => void
}

export function CompleteStep({ score, onContinue }: CompleteStepProps) {
  const { t } = useI18n()
  const learnedKeys = [
    'steps.complete.learned.0',
    'steps.complete.learned.1',
    'steps.complete.learned.2',
    'steps.complete.learned.3',
    'steps.complete.learned.4',
    'steps.complete.learned.5',
    'steps.complete.learned.6',
    'steps.complete.learned.7',
  ]

  return (
    <StepFrame kicker={t('steps.complete.kicker')} title={t('steps.complete.title')} guidance={t('steps.complete.guidance')}>
      <div className="complete">
        <div className="complete__badge" aria-hidden>
          <CircleCheck size={26} strokeWidth={1.5} />
        </div>

        <div className="complete__panel panel panel--inset">
          <span className="text-label muted">{t('steps.complete.learnedLabel')}</span>
          <ul className="complete__learned">
            {learnedKeys.map((key) => (
              <li key={key}>
                <CircleCheck size={14} strokeWidth={1.75} aria-hidden className="accent-text" />
                {t(key)}
              </li>
            ))}
          </ul>
        </div>

        <div className="complete__score panel panel--inset">
          <span className="text-label muted">{t('steps.compare.score')}</span>
          <span className="text-mono accent-text" style={{ fontSize: 30, fontWeight: 600 }}>
            {score}
          </span>
          <span className="text-mono faint">/ 100</span>
        </div>

        <div className="complete__next">
          <span className="text-label muted">{t('steps.complete.nextLabel')}</span>
          <p className="text-section">{t('steps.complete.nextTitle')}</p>
          <p className="muted">{t('steps.complete.nextBody')}</p>
        </div>

        <Button onClick={onContinue} style={{ minWidth: 200 }}>
          {t('common.continue')}
          <ArrowRight size={16} strokeWidth={1.75} aria-hidden />
        </Button>
      </div>
    </StepFrame>
  )
}
import { ArrowRight } from 'lucide-react'
import { objectiveStatuses } from '../engine'
import { StepFrame, Callout } from '../components/StepFrame'
import { Button } from '../../../design-system/Button'
import { Tag } from '../../../design-system/Status'
import { useI18n } from '../../../i18n'
import { useLabCopy } from '../copy'
import type { CIAStatus, CIAKey, ObjectiveId } from '../types'

interface ObjectiveStepProps {
  objective: ObjectiveId
  onObjective: (id: ObjectiveId) => void
  onContinue: () => void
}

const CIA_KEYS: CIAKey[] = ['confidentiality', 'integrity', 'availability']

function ImpactRow({ name, status, statusText }: { name: string; status: CIAStatus; statusText: string }) {
  const blocked = status === 'COMPROMISED' || status === 'AT RISK'
  return (
    <div className="impact-row">
      <span className="impact-row__name muted">{name}</span>
      <Tag tone={blocked ? 'compromised' : 'protected'}>{statusText}</Tag>
    </div>
  )
}

function statusKey(s: CIAStatus): string {
  const map: Record<CIAStatus, string> = {
    COMPROMISED: 'statusLabels.compromised',
    'AT RISK': 'statusLabels.atRisk',
    PROTECTED: 'statusLabels.protected',
    UNCHANGED: 'statusLabels.unchanged',
    RECOVERED: 'statusLabels.recovered',
  }
  return map[s]
}

export function ObjectiveStep({ objective, onObjective, onContinue }: ObjectiveStepProps) {
  const { t } = useI18n()
  const { objectives, objectiveById } = useLabCopy()
  const impact = objectiveStatuses(objective)

  return (
    <StepFrame
      kicker={t('steps.objective.kicker')}
      phase="attacker"
      title={t('steps.objective.title')}
      guidance={t('steps.objective.guidance')}
      footer={
        <div className="step-footer">
          <Button onClick={onContinue}>
            {t('common.continue')}
            <ArrowRight size={16} strokeWidth={1.75} aria-hidden />
          </Button>
        </div>
      }
    >
      <div className="objectives">
        <div className="objectives__grid">
          {objectives.map((o) => {
            const isOn = o.id === objective
            return (
              <button
                key={o.id}
                type="button"
                className={`objective${isOn ? ' is-on' : ''}`}
                onClick={() => onObjective(o.id)}
                aria-pressed={isOn}
              >
                <span className="objective__head">
                  <span className="objective__title">{o.label}</span>
                  <span className="text-label muted">{t(`labData.terms.c.${CIA_KEYS.indexOf(o.primaryCia)}`)}</span>
                </span>
                <span className="muted">{o.detail}</span>
              </button>
            )
          })}
        </div>

        <div className="objectives__result">
          <div className="panel panel--inset impact">
            <span className="text-label muted">{t('steps.objective.consequence')}</span>
            <p className="text-section">{t('steps.objective.executed')}</p>
            {CIA_KEYS.map((key) => (
              <ImpactRow key={key} name={t(`labData.terms.cHint.${key}`)} status={impact[key]} statusText={t(statusKey(impact[key]))} />
            ))}
            <p className="muted">
              {t('steps.objective.tookTheHit', {
                property: t(`labData.terms.c.${CIA_KEYS.indexOf(objectiveById[objective].primaryCia)}`),
              })}
            </p>
          </div>

          <Callout label={t('steps.objective.callout')}>
            <p>{t('steps.objective.calloutBody')}</p>
            <p className="muted">{t('steps.objective.calloutNote')}</p>
          </Callout>
        </div>
      </div>
    </StepFrame>
  )
}
import { ArrowRight } from 'lucide-react'
import { noDefenseRun, scoreRun, type CauseRow } from '../engine'
import { StepFrame } from '../components/StepFrame'
import { Button } from '../../../design-system/Button'
import { Tag, Status } from '../../../design-system/Status'
import { useI18n } from '../../../i18n'
import { useLabCopy } from '../copy'
import type { AttackRun, CIAStatus, ObjectiveId } from '../types'

interface CompareStepProps {
  afterRun: AttackRun
  objective: ObjectiveId
  onContinue: () => void
}

export function CompareStep({ afterRun, objective, onContinue }: CompareStepProps) {
  const { t } = useI18n()
  const { objectiveById, controlById } = useLabCopy()
  const before = noDefenseRun(objective)
  const scored = scoreRun(afterRun)
  const objectiveLabel = objectiveById[objective]?.label ?? ''

  return (
    <StepFrame
      kicker={t('steps.compare.kicker')}
      phase="defender"
      title={t('steps.compare.title')}
      guidance={t('steps.compare.guidance')}
      footer={
        <div className="row step-footer">
          <Button onClick={onContinue}>
            {t('common.continue')}
            <ArrowRight size={16} strokeWidth={1.75} aria-hidden />
          </Button>
        </div>
      }
    >
      <div className="stack-5">
        <div className="compare">
          <section className="compare__board">
            <div className="compare__head">
              <span className="text-label muted">{t('steps.compare.before')}</span>
              <span className="tag">{t('steps.compare.noDefenses')}</span>
            </div>
            <CompareRow label={t('steps.compare.progression')} value={t('steps.compare.stagesCount', { n: before.passedCount })} />
            <CompareRow label={t('steps.compare.objective')} value={objectiveLabel} />
            <CompareRow label={t('steps.compare.confidentiality')} value={statusText(t, before.confidentiality)} tone={tone(before.confidentiality)} />
            <CompareRow label={t('steps.compare.integrity')} value={statusText(t, before.integrity)} tone={tone(before.integrity)} />
            <CompareRow label={t('steps.compare.availability')} value={statusText(t, before.availability)} tone={tone(before.availability)} />
            <CompareResult label={t('steps.compare.businessImpact')} value="HIGH" />
          </section>

          <section className="compare__board compare__board--after">
            <div className="compare__head">
              <span className="text-label muted">{t('steps.compare.after')}</span>
              <span className="tag tag--accent">{t('steps.compare.yourDefenses')}</span>
            </div>
            <CompareRow label={t('steps.compare.progression')} value={t('steps.compare.stagesCount', { n: afterRun.passedCount })} />
            <CompareRow label={t('steps.compare.objective')} value={objectiveLabel} />
            <CompareRow label={t('steps.compare.confidentiality')} value={statusText(t, afterRun.confidentiality)} tone={tone(afterRun.confidentiality)} />
            <CompareRow label={t('steps.compare.integrity')} value={statusText(t, afterRun.integrity)} tone={tone(afterRun.integrity)} />
            <CompareRow label={t('steps.compare.availability')} value={statusText(t, afterRun.availability)} tone={tone(afterRun.availability)} />
            <CompareResult label={t('steps.compare.businessImpact')} value={impact(afterRun)} />
          </section>
        </div>

        <div className="result-row">
          <section className="score panel panel--inset">
            <span className="text-label muted">{t('steps.compare.score')}</span>
            <span className="score__num text-mono">{scored.score}</span>
            <span className="text-mono faint">/ 100</span>
            <div className="progress-bar" style={{ width: '100%' }} aria-hidden>
              <div className="progress-bar__fill" style={{ width: `${scored.score}%` }} />
            </div>
            <span className="muted" style={{ fontSize: 'var(--text-label)' }}>
              {t('steps.compare.derived')}
            </span>
          </section>

          <section className="why panel panel--elevated">
            <span className="text-label muted">{t('steps.compare.whyTitle')}</span>
            <ul className="why__list">
              {scored.why.length === 0 ? (
                <li className="muted">{t('steps.compare.noControls')}</li>
              ) : (
                scored.why.map((w, i) => (
                  <WhyItem key={i} row={w} t={t} controlName={w.control ? controlById[w.control]?.name : undefined} />
                ))
              )}
            </ul>
          </section>
        </div>
      </div>
    </StepFrame>
  )
}

type TFunc = (k: string, v?: Record<string, string | number>) => string

function WhyItem({ row, t, controlName }: { row: CauseRow; t: TFunc; controlName?: string }) {
  return (
    <li className="why__item">
      <Status tone="accent" icon={row.stage === 'recovery' ? 'check' : 'info'}>
        <span className="why__stage text-mono">{row.stage}</span>
        {row.control ? t(row.detailKey, { control: controlName ?? '' }) : t(row.detailKey)}
      </Status>
    </li>
  )
}

function statusText(t: TFunc, s: CIAStatus): string {
  const map: Record<CIAStatus, string> = {
    COMPROMISED: 'statusLabels.compromised',
    'AT RISK': 'statusLabels.atRisk',
    PROTECTED: 'statusLabels.protected',
    UNCHANGED: 'statusLabels.unchanged',
    RECOVERED: 'statusLabels.recovered',
  }
  return t(map[s])
}

function CompareRow({
  label,
  value,
  tone,
}: {
  label: string
  value: string
  tone?: 'bad' | 'good' | 'neutral'
}) {
  const tt = tone === 'bad' ? 'compromised' : tone === 'good' ? 'protected' : 'neutral'
  return (
    <div className="compare__row">
      <span className="muted">{label}</span>
      <Tag tone={tt}>{value}</Tag>
    </div>
  )
}

function CompareResult({ label, value }: { label: string; value: string }) {
  const bad = value === 'HIGH'
  return (
    <div className="compare__row compare__row--total">
      <span className="muted">{label}</span>
      <span className={bad ? 'accent-text text-mono' : 'text-mono'}>{value}</span>
    </div>
  )
}

function tone(s: CIAStatus): 'bad' | 'good' | 'neutral' {
  if (s === 'COMPROMISED' || s === 'AT RISK') return 'bad'
  if (s === 'PROTECTED' || s === 'RECOVERED') return 'good'
  return 'neutral'
}

function impact(run: AttackRun) {
  const anyHurt =
    run.confidentiality === 'COMPROMISED' ||
    run.integrity === 'COMPROMISED' ||
    run.availability === 'COMPROMISED' ||
    run.availability === 'AT RISK'
  return anyHurt ? 'HIGH' : 'LOWER'
}
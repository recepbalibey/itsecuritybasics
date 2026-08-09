import { useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { StepFrame, Callout } from '../components/StepFrame'
import { SystemMap, AssetInspector } from '../components/SystemMap'
import { Button } from '../../../design-system/Button'
import { useLabCopy } from '../copy'
import { useI18n } from '../../../i18n'

interface UnderstandStepProps {
  onContinue: () => void
}

export function UnderstandStep({ onContinue }: UnderstandStepProps) {
  const { t } = useI18n()
  const { assets } = useLabCopy()
  const [selected, setSelected] = useState<string | null>(null)
  const [inspected, setInspected] = useState<string[]>([])
  const visible = selected ? assets.find((a) => a.id === selected) ?? null : null

  const select = (id: string) => {
    setSelected(id)
    setInspected((prev) => (prev.includes(id) ? prev : [...prev, id]))
  }

  return (
    <StepFrame
      kicker={t('steps.understand.kicker')}
      phase="attacker"
      title={t('steps.understand.title')}
      guidance={t('steps.understand.guidance')}
      footer={
        <div className="row">
          <Button onClick={onContinue} disabled={inspected.length < 3}>
            {t('common.continue')}
            <ArrowRight size={16} strokeWidth={1.75} aria-hidden />
          </Button>
          <span className="muted" style={{ fontSize: 'var(--text-label)' }}>
            {t('steps.understand.continueHint')}
          </span>
        </div>
      }
    >
      <div className="understand">
        <div className="understand__map">
          <div className="understand__status panel panel--inset">
            <span className="text-label muted">{t('steps.understand.weakLabel')}</span>
            <span className="text-mono accent-text" style={{ fontSize: 26, fontWeight: 600 }}>
              {t('steps.understand.weak')}
            </span>
            <span className="muted">{t('steps.understand.weakNote')}</span>
          </div>
          <SystemMap assets={assets} selected={selected} onSelect={select} />
          <p className="muted" style={{ fontSize: 'var(--text-label)' }}>
            {t('steps.understand.mapNote')}
          </p>
        </div>
        <div className="understand__side">
          {visible ? (
            <AssetInspector asset={visible} onClose={() => setSelected(null)} />
          ) : (
            <div className="state-block state-block--tall">
              <span className="text-label accent-text">{t('steps.understand.stateTitle')}</span>
              <p className="muted">{t('steps.understand.stateBody')}</p>
            </div>
          )}
          {inspected.length >= 3 ? (
            <Callout label={t('steps.understand.ciaCallout')}>
              <p className="muted">{t('steps.understand.ciaLead')}</p>
              <ul className="cia-list">
                {(['confidentiality', 'integrity', 'availability'] as const).map((k) => (
                  <li key={k}>
                    <strong>{t(`labData.terms.c.${['confidentiality', 'integrity', 'availability'].indexOf(k)}`)}</strong>:{' '}
                    {t(`labData.terms.cHint.${k}`)}
                  </li>
                ))}
              </ul>
            </Callout>
          ) : null}
        </div>
      </div>
    </StepFrame>
  )
}
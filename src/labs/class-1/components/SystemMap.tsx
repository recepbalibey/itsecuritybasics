import { ChevronDown } from 'lucide-react'
import { useI18n } from '../../../i18n'
import type { Asset, CIAKey, CIALevel } from '../types'

export function CiaGauge({ value }: { value: Record<CIAKey, CIALevel> }) {
  const { t } = useI18n()
  const keys: CIAKey[] = ['confidentiality', 'integrity', 'availability']
  const levelCount: Record<CIALevel, number> = { HIGH: 3, MEDIUM: 2, LOW: 1 }
  return (
    <div className="stack-3">
      {keys.map((k) => {
        const lv = value[k]
        const filled = levelCount[lv]
        return (
          <div key={k} className="cia-row">
            <div className="cia-row__label">
              <span className="cia-row__name">{t(`labData.terms.c.${keys.indexOf(k)}`)}</span>
              <span className="text-mono accent-text">{lv}</span>
            </div>
            <div className="cia-row__bar" role="img" aria-label={`${t(`labData.terms.c.${keys.indexOf(k)}`)}: ${lv}`}>
              {[0, 1, 2].map((i) => (
                <span key={i} className={i < filled ? 'cia-row__seg is-filled' : 'cia-row__seg'} />
              ))}
            </div>
            <span className="cia-row__hint muted">{t(`labData.terms.cHint.${k}`)}</span>
          </div>
        )
      })}
    </div>
  )
}

interface NodeProps {
  asset: Asset
  selected: boolean
  onClick: () => void
}

function MapNode({ asset, selected, onClick }: NodeProps) {
  const { t } = useI18n()
  return (
    <button
      type="button"
      className={`mapnode${selected ? ' is-selected' : ''}`}
      onClick={onClick}
      aria-pressed={selected}
      aria-label={t('steps.understand.inspectAria', { asset: asset.name })}
      tabIndex={0}
    >
      <span className="mapnode__name">{asset.name}</span>
      <span className={`mapnode__type${selected ? ' accent-text' : ''}`}>{asset.type}</span>
      {asset.importance === 'HIGH' ? <span className="mapnode__tag">{t('statusLabels.highImportance')}</span> : null}
    </button>
  )
}

const MapLink = () => <ChevronDown size={16} strokeWidth={1.5} aria-hidden className="maplink" />

interface SystemMapProps {
  assets: Asset[]
  selected: string | null
  onSelect: (id: string) => void
}

export function SystemMap({ assets, selected, onSelect }: SystemMapProps) {
  const { t } = useI18n()
  const find = (id: string) => assets.find((a) => a.id === id)!
  return (
    <div className="sysmap hologram-zone" role="group" aria-label="NovaTech system map">
      <div className="sysmap__zone sysmap__zone--internet">
        <span className="text-label muted sysmap__zone-label">{t('labData.zones.internet')}</span>
        <div className="sysmap__row">
          <MapNode asset={find('web')} selected={selected === 'web'} onClick={() => onSelect('web')} />
        </div>
      </div>
      <div className="sysmap__connector">
        <MapLink />
      </div>
      <div className="sysmap__zone sysmap__zone--edge">
        <span className="text-label muted sysmap__zone-label">{t('labData.zones.edge')}</span>
        <div className="sysmap__row">
          <MapNode asset={find('email')} selected={selected === 'email'} onClick={() => onSelect('email')} />
        </div>
      </div>
      <div className="sysmap__connector">
        <MapLink />
      </div>
      <div className="sysmap__zone sysmap__zone--core">
        <span className="text-label muted sysmap__zone-label">{t('labData.zones.core')}</span>
        <div className="sysmap__row">
          <MapNode asset={find('app')} selected={selected === 'app'} onClick={() => onSelect('app')} />
          <MapNode asset={find('db')} selected={selected === 'db'} onClick={() => onSelect('db')} />
          <MapNode asset={find('backup')} selected={selected === 'backup'} onClick={() => onSelect('backup')} />
        </div>
      </div>
      <div className="sysmap__connector">
        <MapLink />
      </div>
      <div className="sysmap__zone sysmap__zone--employees">
        <span className="text-label muted sysmap__zone-label">{t('labData.zones.employees')}</span>
        <div className="sysmap__row">
          <MapNode asset={find('laptop')} selected={selected === 'laptop'} onClick={() => onSelect('laptop')} />
          <MapNode asset={find('admin')} selected={selected === 'admin'} onClick={() => onSelect('admin')} />
        </div>
      </div>
    </div>
  )
}

interface InspectorProps {
  asset: Asset
  onClose: () => void
}

export function AssetInspector({ asset, onClose }: InspectorProps) {
  const { t } = useI18n()
  return (
    <aside className="inspector" aria-label={t('steps.understand.inspectAria', { asset: asset.name })}>
      <div className="inspector__head">
        <span className="text-label muted">{t('labData.terms.asset')}</span>
        <button type="button" className="iconbtn" onClick={onClose} aria-label={t('steps.understand.closeInspector')}>
          <CloseIcon />
        </button>
      </div>
      <div className="stack-4">
        <div className="stack-2">
          <h3 className="text-section">{asset.name}</h3>
          <p className="muted">{asset.description}</p>
        </div>
        <div className="inspector__facts stack-2">
          {asset.details.map((d) => (
            <div key={d.label} className="inspector__fact">
              <span className="text-label faint">{d.label}</span>
              <span>{d.value}</span>
            </div>
          ))}
        </div>
        <div className="inspector__cia">
          <span className="text-label muted">{t('labData.terms.whyCia')}</span>
          <CiaGauge value={asset.cia} />
        </div>
      </div>
    </aside>
  )
}

const CloseIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
)

// re-export for convenience
export { CloseIcon }